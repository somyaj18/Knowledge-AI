"""
Document Processing Pipeline
Extract text → Chunk → Embed (HuggingFace) → Store in FAISS
"""

import os
import pickle
from PyPDF2 import PdfReader
from docx import Document as DocxDocument
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from config import get_settings
from database import SessionLocal
from models import Document

settings = get_settings()

# Use a lightweight local embedding model (no API key needed)
_embeddings = None


def get_embeddings():
    global _embeddings
    if _embeddings is None:
        _embeddings = HuggingFaceEmbeddings(
            model_name="all-MiniLM-L6-v2",
            model_kwargs={"device": "cpu"},
        )
    return _embeddings


def _faiss_path(user_id: int) -> str:
    """Return the FAISS index path for a specific user."""
    return os.path.join(settings.FAISS_DIR, f"user_{user_id}")


def get_vectorstore(user_id: int):
    """Load an existing FAISS index for a user, or return None."""
    path = _faiss_path(user_id)
    if os.path.exists(path):
        return FAISS.load_local(path, get_embeddings(), allow_dangerous_deserialization=True)
    return None


def extract_text(file_path: str) -> str:
    """Extract raw text from PDF, DOCX, or TXT files."""
    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".pdf":
        reader = PdfReader(file_path)
        return "\n".join(page.extract_text() or "" for page in reader.pages)

    elif ext == ".docx":
        doc = DocxDocument(file_path)
        return "\n".join(para.text for para in doc.paragraphs)

    elif ext == ".txt":
        with open(file_path, "r", encoding="utf-8") as f:
            return f.read()

    raise ValueError(f"Unsupported file type: {ext}")


def chunk_text(text: str) -> list[str]:
    """Split text into semantically meaningful chunks."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    return splitter.split_text(text)


def process_document(document_id: int, file_path: str, user_id: int):
    """
    Background task: process an uploaded document.
    1. Extract text
    2. Chunk text
    3. Generate embeddings (HuggingFace, free & local)
    4. Store in FAISS index
    5. Update document status
    """
    db = SessionLocal()
    try:
        # Extract
        text = extract_text(file_path)
        if not text.strip():
            _update_status(db, document_id, "failed")
            return

        # Chunk
        chunks = chunk_text(text)
        if not chunks:
            _update_status(db, document_id, "failed")
            return

        # Embed + Store in FAISS
        metadatas = [{"document_id": document_id, "user_id": user_id, "chunk_index": i} for i, _ in enumerate(chunks)]

        embeddings = get_embeddings()
        existing_store = get_vectorstore(user_id)

        if existing_store:
            existing_store.add_texts(texts=chunks, metadatas=metadatas)
            existing_store.save_local(_faiss_path(user_id))
        else:
            os.makedirs(settings.FAISS_DIR, exist_ok=True)
            new_store = FAISS.from_texts(texts=chunks, embedding=embeddings, metadatas=metadatas)
            new_store.save_local(_faiss_path(user_id))

        # Mark as ready
        _update_status(db, document_id, "ready")

    except Exception as e:
        print(f"[ERROR] Document processing failed: {e}")
        _update_status(db, document_id, "failed")
    finally:
        db.close()


def _update_status(db, document_id: int, status: str):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if doc:
        doc.status = status
        db.commit()
