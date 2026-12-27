# Knowledge-AI — AI Knowledge Assistant SaaS

🚀 **Live demo:** https://knowledge-ai-ruby.vercel.app

## Demo



https://github.com/user-attachments/assets/80c1f2d2-9d29-40fe-921b-4d1a9e61fe6d



Built by [Somya Jain](https://github.com/somyaj18), AI/ML Engineer.

A full-stack AI-powered document chat application using RAG (Retrieval-Augmented Generation). Upload documents (PDF, DOCX, TXT) and ask questions — the AI finds answers from your uploaded content.

## Features

- User registration and login (JWT authentication)
- Upload PDF, DOCX and TXT documents from the dashboard
- Document processing with status tracking ("processing" → "ready")
- Chat with a selected document and get answers grounded in its content
- Conversation history

## How it works

1. The Next.js frontend sends uploads and questions to the FastAPI backend.
2. The backend extracts and chunks document text, embeds it with HuggingFace `all-MiniLM-L6-v2`, and stores vectors in a local FAISS index.
3. For each question, relevant chunks are retrieved and passed as context to Groq-hosted Llama 3 via LangChain, which generates the answer.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js App Router, TailwindCSS, Axios |
| Backend | FastAPI, SQLAlchemy, Pydantic |
| AI / RAG | LangChain, Groq API (Llama 3 70B) |
| Embeddings | HuggingFace (all-MiniLM-L6-v2) |
| Vector DB | FAISS (local) |
| Database | SQLite (dev) / PostgreSQL (prod) |

## Quick start

### 1. Backend

First, generate your Groq API key from the [Groq Console](https://console.groq.com/keys).

```bash
cd backend
pip install -r requirements.txt
# Edit the `.env` file and set your GROQ_API_KEY
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

The backend API will run at `http://127.0.0.1:8000`.

### 2. Frontend

Open a new terminal window:

```bash
cd frontend
npm install
npm run dev
```

The application will run at `http://localhost:3000`.

### 3. Usage

1. Open [http://localhost:3000](http://localhost:3000) in your browser.
2. **Register** a new account (or log in if you already have one).
3. From the dashboard, drag and drop to **upload** a PDF, DOCX, or TXT document.
4. Wait for processing to complete (status changes from "processing" to "ready").
5. Go to the **Chat** tab, select your uploaded document from the dropdown, and ask questions about its content.
6. Review your old conversations in the **History** tab.

## Environment variables (`backend/.env`)

```ini
DATABASE_URL=sqlite:///./app.db
SECRET_KEY=change-me-to-a-random-secret-key-in-production
GROQ_API_KEY=gsk_your_groq_api_key_here
UPLOAD_DIR=uploads
FAISS_DIR=faiss_index
```

## Author

**Somya Jain** — AI/ML Engineer · [GitHub](https://github.com/somyaj18) · [LinkedIn](https://www.linkedin.com/in/somya-jain-142630250/)
