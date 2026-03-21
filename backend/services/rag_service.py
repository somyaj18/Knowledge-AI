"""
RAG Service — Groq + Llama 3
Question → Embed → FAISS Search → Build Prompt → Groq Llama → Answer
"""

from langchain_groq import ChatGroq
from services.document_processor import get_vectorstore
from config import get_settings

settings = get_settings()


def ask_question(question: str, document_id: int, user_id: int) -> dict:
    """
    Perform a RAG query:
    1. Semantic search in FAISS for relevant chunks
    2. Build a prompt with retrieved context
    3. Send to Groq (Llama 3) and return the answer
    """
    vectorstore = get_vectorstore(user_id)

    if not vectorstore:
        return {
            "answer": "No documents have been processed yet. Please upload and wait for processing.",
            "sources": [],
        }

    # Similarity search — get top chunks, then filter by document_id
    results = vectorstore.similarity_search(query=question, k=8)
    filtered = [doc for doc in results if doc.metadata.get("document_id") == document_id][:4]

    if not filtered:
        return {
            "answer": "I couldn't find relevant information in this document to answer your question.",
            "sources": [],
        }

    # Build context from retrieved chunks
    context_parts = []
    sources = []
    for i, doc in enumerate(filtered):
        context_parts.append(doc.page_content)
        sources.append(f"Chunk {doc.metadata.get('chunk_index', i)}")

    context = "\n\n---\n\n".join(context_parts)

    # Build prompt
    prompt = f"""You are a helpful AI assistant. Answer the user's question using ONLY the provided context from their document. If the answer is not in the context, say so clearly.

Context from the document:
{context}

User's Question: {question}

Instructions:
- Answer accurately based on the context
- If the context doesn't contain enough information, say so
- Be concise but thorough
- Use bullet points or numbered lists when appropriate

Answer:"""

    # Call Groq with Llama 3 model
    llm = ChatGroq(
        model="llama-3.3-70b-versatile",
        groq_api_key=settings.GROQ_API_KEY,
        temperature=0.2,
    )

    response = llm.invoke(prompt)

    return {
        "answer": response.content,
        "sources": sources,
    }


def delete_document_vectors(document_id: int, user_id: int):
    """
    Note: FAISS doesn't support easy deletion by metadata.
    For now, this is a no-op. A full rebuild could be done if needed.
    """
    pass
