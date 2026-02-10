import os
import io
import uuid
import easyocr
import torch
import numpy as np
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from PIL import Image

# LangChain & Vector Store
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.llms import Ollama
from langchain.docstore.document import Document
from langchain.chains import RetrievalQA

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
DB_DIR = "./chroma_db"
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3")

# Initialize Local Components
print("--- Loading Local OCR & Embedding Models ---")
reader = easyocr.Reader(['en'], gpu=torch.cuda.is_available())
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
vector_db = Chroma(persist_directory=DB_DIR, embedding_function=embeddings)
llm = Ollama(model=OLLAMA_MODEL)

class QueryRequest(BaseModel):
    question: str

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        image_np = np.array(image)

        # 1. Local OCR
        print(f"--- Scanning: {file.filename} ---")
        result = reader.readtext(image_np, detail=0)
        full_text = " ".join(result)

        if not full_text.strip():
            raise HTTPException(status_code=400, detail="No text detected")

        # 2. Local Indexing
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
        texts = text_splitter.split_text(full_text)
        
        documents = [
            Document(page_content=t, metadata={"source": file.filename}) 
            for t in texts
        ]
        
        vector_db.add_documents(documents)
        vector_db.persist()

        return {"status": "success", "message": f"Indexed {len(texts)} chunks"}
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ask")
async def ask_question(request: QueryRequest):
    try:
        qa_chain = RetrievalQA.from_chain_type(
            llm=llm,
            chain_type="stuff",
            retriever=vector_db.as_retriever(search_kwargs={"k": 4}),
            return_source_documents=True
        )

        result = qa_chain.invoke({"query": request.question})
        
        return {
            "answer": result["result"],
            "sources": [doc.page_content for doc in result["source_documents"]]
        }
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)