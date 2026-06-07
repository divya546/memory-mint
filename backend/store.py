import chromadb
import uuid

client = chromadb.Client()
collection = client.get_or_create_collection("memorymint")

def add_document(chunks: list[str], embeddings: list[list[float]], doc_id: str):
    ids = [f"{doc_id}_{i}" for i in range(len(chunks))]
    collection.add(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=[{"doc_id": doc_id, "chunk": i} for i in range(len(chunks))]
    )
    return len(chunks)

def query_similar(embedding: list[float], top_k: int = 5) -> list[str]:
    results = collection.query(query_embeddings=[embedding], n_results=top_k)
    return results["documents"][0]