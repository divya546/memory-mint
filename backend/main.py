from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uuid
import PyPDF2
import io
from embedder import embed, chunk_text
from store import add_document, query_similar

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

async def extract_text(file: UploadFile) -> str:
    content = await file.read()
    if file.filename.endswith(".pdf"):
        reader = PyPDF2.PdfReader(io.BytesIO(content))
        return " ".join(page.extract_text() for page in reader.pages)
    # Try encodings in order until one works and returns actual text
    for encoding in ["utf-8-sig", "utf-16", "utf-8", "latin-1"]:
        try:
            text = content.decode(encoding).strip()
            if text:  # only accept if we got actual content
                return text
        except (UnicodeDecodeError, Exception):
            continue
    return ""
@app.post("/upload")
@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    text = await extract_text(file)
    if not text:
        return {"error": "Could not extract text from file"}
    chunks = chunk_text(text)
    if not chunks:
        return {"error": "No chunks generated"}
    embeddings = embed(chunks)
    doc_id = str(uuid.uuid4())
    n = add_document(chunks, embeddings, doc_id)
    return {"doc_id": doc_id, "chunks_stored": n}

class QueryRequest(BaseModel):
    question: str

@app.post("/query")
async def query(req: QueryRequest):
    q_embedding = embed([req.question])[0]
    chunks = query_similar(q_embedding, top_k=5)
    context = "\n\n".join(chunks)
    return {
        "answer": f"Based on your knowledge base:\n\n{context[:800]}",
        "sources": chunks
    }

@app.get("/health")
async def health():
    return {"status": "ok"}