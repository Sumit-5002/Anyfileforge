# AnyFileForge Server

Backend server for AnyFileForge file processing platform.

## Features

- **PDF Processing**: Merge, split, and compress PDF files
- **Image Processing**: Resize, compress, convert, and crop images
- **Engineer Tools**: JSON formatter, Base64 encoder, regex tester, code minifier
- **Researcher Tools**: CSV plotter, BibTeX parser, statistical analysis

## Tech Stack

- Node.js + Express
- pdf-lib for PDF processing
- Sharp for image processing
- Multer for file uploads
- Helmet for security
- Rate limiting for API protection

## Server Type

This project uses a **Node.js + Express REST API server** for online mode processing.
The frontend calls endpoints under `/api/*` when online mode is enabled.

## Installation

```bash
cd server
npm install
```

## Configuration

Create a `.env` file:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE=52428800
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
FILE_RETENTION_MINUTES=30
CLEANUP_INTERVAL_MS=300000
```

In the frontend root `.env`, set:

```env
VITE_SERVER_URL=http://localhost:5000
VITE_PREMIUM_KEEP_ALIVE_MS=480000
```

For the Render web service, set these in **Render → your backend service → Environment**:

```env
NODE_ENV=production
CLIENT_URL=https://anyfileforge.web.app
```

`CLIENT_URL` must be the frontend origin. Add `CLIENT_URLS` as a comma-separated list only if the frontend also uses other domains. Render supplies `PORT`; do not set a fixed `PORT` in the Render dashboard. `TRUST_PROXY_HOPS` defaults to `1` for Render. The remaining upload, cleanup, and rate-limit settings have safe defaults shown above, so they are optional.

The Regex Tester server option sends its pattern and test text to this backend. The web app uses `VITE_SERVER_URL` from the GitHub Actions build environment (or its built-in Render URL fallback); it is not a Render backend environment variable.

`VITE_PREMIUM_KEEP_ALIVE_MS` keeps premium online mode warm-up pings active (default 8 minutes) to reduce cold starts on platforms that sleep inactive services.

## Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

Then start the frontend in the project root:

```bash
npm run dev
```

## API Endpoints

### Health Check
- `GET /api/health` - Server health status

### PDF Operations
- `POST /api/pdf/merge` - Merge multiple PDFs
- `POST /api/pdf/split` - Split PDF pages
- `POST /api/pdf/compress` - Compress PDF
- `POST /api/pdf/ocr` - OCR scanned PDF and return searchable PDF
- `POST /api/pdf/edit` - Add text overlay to PDF
- `POST /api/pdf/pdfa` - Archive-oriented PDF rewrite
- `POST /api/pdf/protect` - Password-protect PDF

### Image Operations
- `POST /api/image/resize` - Resize image
- `POST /api/image/compress` - Compress image
- `POST /api/image/convert` - Convert image format
- `POST /api/image/crop` - Crop image

### Engineer Tools
- `POST /api/engineer/json-format` - Format/minify JSON
- `POST /api/engineer/base64` - Encode/decode Base64
- `POST /api/engineer/regex-test` - Test regex patterns
- `POST /api/engineer/minify` - Minify code
- `POST /api/engineer/hash` - Generate hash

### Researcher Tools
- `POST /api/researcher/csv-to-json` - Convert CSV to JSON
- `POST /api/researcher/csv-plot` - Generate chart data from CSV
- `POST /api/researcher/bibtex-parse` - Parse BibTeX entries
- `POST /api/researcher/stats` - Statistical analysis

## Security Features

- Helmet.js for HTTP headers security
- CORS protection
- Rate limiting (100 requests per 15 minutes)
- File size limits (50MB max)
- File type validation
- Automatic upload cleanup (default retention: 30 minutes)

## OCR Requirements

`POST /api/pdf/ocr` uses Python OCR and returns a searchable PDF.

Install runtime dependencies on the server host:

1. Python 3.9+
2. Tesseract OCR binary (`tesseract` available on PATH)
3. Python packages:

```bash
pip install ocrmypdf pytesseract pymupdf pillow
```

Optional environment variable:

```env
PYTHON_BIN=python
```

## License

MIT
