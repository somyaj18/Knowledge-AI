import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import get_settings
from database import engine, Base
from routers import auth_router, documents_router, chat_router

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create DB tables on startup."""
    Base.metadata.create_all(bind=engine)
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.FAISS_DIR, exist_ok=True)
    yield


app = FastAPI(
    title="AI Knowledge Assistant",
    description="Upload documents and chat with them using RAG",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow all origins for development (JWT auth uses headers, not cookies)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth_router.router)
app.include_router(documents_router.router)
app.include_router(chat_router.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "AI Knowledge Assistant API is running"}
