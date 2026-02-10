# SnapSolve AI - OCR & RAG Question Paper Assistant

A professional AI application designed to scan question papers, extract content, and provide context-aware answers.

## 📂 Project Structure

```text
snap-solve-ai/               # Root project folder
├── backend/                 # Python FastAPI Microservice
│   ├── main.py              # FastAPI, OCR, and RAG logic
│   ├── requirements.txt     # Python dependencies
│   └── chroma_db/           # Vector Database folder
│
├── frontend/                # React (Vite + TypeScript) Application
│   ├── index.html           # Main HTML template
│   ├── package.json         # Node.js dependencies
│   ├── tsconfig.json        # TypeScript configuration
│   ├── vite.config.ts       # Vite build configuration
│   └── src/                 # Application Source Code
│       ├── components/      # UI: ChatBubble.tsx, KnowledgeBase.tsx, etc.
│       ├── services/        # Logic: ragService.ts, geminiService.ts
│       ├── App.tsx          # Main entry point for the frontend
│       ├── main.tsx         # React DOM rendering
│       └── types.ts         # Type definitions
│
└── README.md                # Project documentation
```

## 🚀 Setup

1. **Backend**: `cd backend && pip install -r requirements.txt && python main.py`
2. **Frontend**: `cd frontend && npm install && npm run dev`
