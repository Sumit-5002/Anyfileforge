FROM node:22-bookworm-slim

ENV PYTHON_BIN=/opt/ocr-venv/bin/python \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    NODE_ENV=production

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 python3-venv tesseract-ocr tesseract-ocr-eng tesseract-ocr-hin \
    tesseract-ocr-spa tesseract-ocr-fra tesseract-ocr-deu ghostscript qpdf \
    && python3 -m venv /opt/ocr-venv \
    && /opt/ocr-venv/bin/pip install --no-cache-dir --upgrade pip \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

COPY requirements-ocr.txt ./
RUN /opt/ocr-venv/bin/pip install --no-cache-dir -r requirements-ocr.txt

COPY . .
RUN mkdir -p /app/uploads && chown -R node:node /app

USER node
EXPOSE 5000
CMD ["node", "server.js"]
