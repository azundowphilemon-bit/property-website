# FastAPI Backend Dockerfile for Hostinger VPS / Docker Manager
FROM python:3.11-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8007 \
    UPLOAD_DIR=/app/data/uploads \
    DATABASE_URL=sqlite:////app/data/db/properties.db

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN mkdir -p /app/data/uploads /app/data/db /app/static

EXPOSE 8007

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8007/health')" || exit 1

CMD ["sh", "-c", "uvicorn main_new:app --host 0.0.0.0 --port ${PORT:-8007}"]
