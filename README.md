# AI Knowledge Assistant SaaS

A full-stack AI-powered document chat application using **RAG (Retrieval-Augmented Generation)**.

Upload documents (PDF, DOCX, TXT) and ask questions — the AI finds answers from your uploaded content.

## Tech Stack

| Layer    | Technology                       |
|----------|----------------------------------|
| Frontend | Next.js App Router, TailwindCSS, Axios |
| Backend  | FastAPI, SQLAlchemy, Pydantic    |
| AI/RAG   | LangChain, Groq API (Llama 3 70B) |
| Embeddings| HuggingFace (all-MiniLM-L6-v2) |
| Vector DB| FAISS (local)                 |
| Database | SQLite (dev) / PostgreSQL (prod) |

## Quick Start

### 1. Backend

First, generate your Groq API key from the [Groq Console](https://console.groq.com/keys).

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
# Edit the `.env` file and set your GROQ_API_KEY:
# GROQ_API_KEY=gsk_your_actual_key_here

# Start the FastAPI server
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
*The backend API will run at `http://127.0.0.1:8000`*

### 2. Frontend

Open a new terminal window:

```bash
cd frontend

# Install dependencies
npm install

# Start the Next.js development server
npm run dev
```
*The application will run at `http://localhost:3000`*

### 3. Usage Guide

1. Open [http://localhost:3000](http://localhost:3000) in your browser.
2. **Register** a new account (or login if you already have one).
3. From the dashboard, drag and drop to **Upload** a PDF, DOCX, or TXT document.
4. Wait for processing to complete (status changes from "processing" to "ready").
5. Go to the **Chat** tab, select your uploaded document from the dropdown, and ask questions about its content.
6. Review your old conversations in the **History** tab.

## Environment Variables (`backend/.env`)

The project uses the following configuration:

```ini
DATABASE_URL=sqlite:///./app.db
SECRET_KEY=change-me-to-a-random-secret-key-in-production
GROQ_API_KEY=gsk_your_groq_api_key_here
UPLOAD_DIR=uploads
FAISS_DIR=faiss_index
```

## API Endpoints

| Method | Endpoint               | Description          |
|--------|------------------------|----------------------|
| POST   | `/api/auth/register`   | Register user        |
| POST   | `/api/auth/login`      | Login & get JWT      |
| GET    | `/api/auth/me`         | Get current user     |
| POST   | `/api/documents/upload`| Upload document      |
| GET    | `/api/documents/`      | List user documents  |
| DELETE | `/api/documents/{id}`  | Delete document      |
| POST   | `/api/chat/ask`        | Ask a question (RAG) |
| GET    | `/api/chat/history`    | Get chat history     |
| GET    | `/api/chat/analytics`  | Dashboard metrics    |
