from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


# ───── Auth ─────
class UserRegister(BaseModel):
    name: str
    email: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ───── Documents ─────
class DocumentOut(BaseModel):
    id: int
    filename: str
    original_name: str
    file_type: str
    file_size: int
    status: str
    upload_date: datetime

    class Config:
        from_attributes = True


# ───── Chat ─────
class ChatRequest(BaseModel):
    document_id: int
    question: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[str] = []


class ChatHistoryItem(BaseModel):
    id: int
    document_id: Optional[int] = None
    question: str
    response: str
    timestamp: datetime

    class Config:
        from_attributes = True


# ───── Analytics ─────
class AnalyticsOut(BaseModel):
    total_documents: int
    total_queries: int
    recent_queries: int
