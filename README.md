# AI Document Intelligence Platform

A web platform where users upload any document (PDF, Excel, image, Word), and AI automatically extracts key fields, summarizes it, answers questions about it, and lets users add notes. All documents are stored and searchable in a dashboard.

**Stack**
- Backend: FastAPI + SQLAlchemy + SQLite
- AI: Google Gemini (`google-generativeai`)
- OCR: Tesseract (via `pytesseract`)
- Frontend: React + Vite + Tailwind (coming next)

## Backend setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate           # Windows (cmd: .venv\Scripts\activate.bat)
pip install -r requirements.txt
copy .env.example .env           # then edit .env and add your GEMINI_API_KEY
python main.py                   # serves on http://localhost:8000
```

Interactive docs at `http://localhost:8000/docs`.

### Environment variables (`backend/.env`)

| Variable         | Default                                | Notes                                        |
|------------------|----------------------------------------|----------------------------------------------|
| `GEMINI_API_KEY` | _empty_                                | Required. Get one from Google AI Studio.     |
| `GEMINI_MODEL`   | `gemini-3.1-flash-lite`                | Override if the requested model is unavailable (e.g. `gemini-2.5-flash`). |
| `DATABASE_URL`   | `sqlite:///./doc_intelligence.db`      | SQLite by default — no Docker needed.        |
| `UPLOAD_DIR`     | `uploads`                              | Relative to the `backend/` folder.           |

### Tesseract for image OCR

`pytesseract` needs the Tesseract binary installed on the host:
- Windows: install from <https://github.com/UB-Mannheim/tesseract/wiki> and ensure `tesseract.exe` is on `PATH`.
- macOS: `brew install tesseract`
- Linux: `sudo apt install tesseract-ocr`

## API

| Method | Endpoint                          | Purpose                                |
|--------|-----------------------------------|----------------------------------------|
| POST   | `/api/documents/upload`           | Upload + parse + queue AI processing   |
| GET    | `/api/documents?search=`          | List / search documents                |
| GET    | `/api/documents/{id}`             | Document details + fields + notes      |
| DELETE | `/api/documents/{id}`             | Delete document and its data           |
| POST   | `/api/ai/{id}/summarize`          | (Re)generate summary                   |
| POST   | `/api/ai/{id}/extract`            | Extract key fields                     |
| POST   | `/api/ai/{id}/ask`                | Q&A — body `{ "question": "..." }`     |
| GET    | `/api/notes/{document_id}`        | List notes for a document              |
| POST   | `/api/notes/{document_id}`        | Add a note — body `{ "content": ... }` |
| PUT    | `/api/notes/{note_id}`            | Edit a note                            |
| DELETE | `/api/notes/{note_id}`            | Delete a note                          |

## Frontend setup

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

In dev, Vite proxies `/api/*` to `http://localhost:8000`, so just start the backend first.

For a production build:

```bash
npm run build
npm run preview
```

To point a built bundle at a non-default backend, set `VITE_API_BASE_URL` at build time:

```bash
VITE_API_BASE_URL=https://api.example.com npm run build
```

### Pages

| Route             | Component   | Purpose                                                |
|-------------------|-------------|--------------------------------------------------------|
| `/`               | Dashboard   | Stats, search, grid of document cards                  |
| `/upload`         | Upload      | Drag & drop upload with progress                       |
| `/document/:id`   | Document    | Summary / Fields / Q&A tabs + Notes side panel         |

Document detail polls every 2.5s while status is `pending` or `processing`, then stops.
