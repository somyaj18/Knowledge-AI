FROM python:3.10-slim

WORKDIR /app

# Install system dependencies if needed
RUN apt-get update && apt-get install -y \
    build-essential \
    sqlite3 \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend files
COPY . .

# Hugging Face runs containers with a non-root user (ID 1000)
# We need to create it and give it ownership of the /app directory so
# it can write the SQLite database (rag.db) and save uploaded files
RUN useradd -m -u 1000 user
RUN chown -R user:user /app
USER user

# Expose the mandatory Hugging Face port
EXPOSE 7860

# Start FastAPI
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
