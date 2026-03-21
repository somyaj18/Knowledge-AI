from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone

from database import get_db
from models import ChatMessage, Document, User
from schemas import ChatRequest, ChatResponse, ChatHistoryItem, AnalyticsOut
from auth import get_current_user
from services.rag_service import ask_question

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("/ask", response_model=ChatResponse)
def chat_ask(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Ask a question about a specific document."""
    # Verify document belongs to user
    doc = (
        db.query(Document)
        .filter(Document.id == payload.document_id, Document.user_id == current_user.id)
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if doc.status != "ready":
        raise HTTPException(status_code=400, detail="Document is still processing")

    # RAG query
    result = ask_question(
        question=payload.question,
        document_id=payload.document_id,
        user_id=current_user.id,
    )

    # Persist chat
    chat = ChatMessage(
        user_id=current_user.id,
        document_id=payload.document_id,
        question=payload.question,
        response=result["answer"],
    )
    db.add(chat)
    db.commit()

    return ChatResponse(answer=result["answer"], sources=result.get("sources", []))


@router.get("/history", response_model=list[ChatHistoryItem])
def chat_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return the chat history for the current user."""
    return (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.timestamp.desc())
        .limit(100)
        .all()
    )


@router.get("/analytics", response_model=AnalyticsOut)
def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return usage analytics for the current user."""
    total_docs = db.query(Document).filter(Document.user_id == current_user.id).count()
    total_queries = db.query(ChatMessage).filter(ChatMessage.user_id == current_user.id).count()
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    recent_queries = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == current_user.id, ChatMessage.timestamp >= week_ago)
        .count()
    )
    return AnalyticsOut(
        total_documents=total_docs,
        total_queries=total_queries,
        recent_queries=recent_queries,
    )
