import { useState } from "react";

export default function App() {
  const [uploadStatus, setUploadStatus] = useState("");
  const [chunksStored, setChunksStored] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploadStatus("Uploading and embedding...");
    setChunksStored(null);
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch("http://localhost:8000/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (data.error) {
  setUploadStatus(data.error);
} else {
  setChunksStored(data.chunks_stored);
  setUploadStatus("Done");
}
    } catch (err) {
      setUploadStatus("Upload failed — is the server running?");
    }
  }

  async function handleQuery() {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer("");
    try {
      const res = await fetch("http://localhost:8000/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setAnswer(data.answer);
    } catch (err) {
      setAnswer("Query failed — is the server running?");
    }
    setLoading(false);
  }

  return (
    <div style={{ fontFamily: "sans-serif", maxWidth: 600, margin: "60px auto", padding: "0 24px" }}>
      <h1 style={{ fontSize: 28, marginBottom: 4 }}>🧠 MemoryMint</h1>
      <p style={{ color: "#666", marginBottom: 40 }}>
        Upload your knowledge. Query it for $0.001.
      </p>

      {/* Upload section */}
      <div style={{ background: "#f9f9f9", border: "1px solid #eee", borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>Upload a document</h2>
        <input type="file" accept=".txt,.pdf" onChange={handleUpload} />
        {uploadStatus && (
          <p style={{ marginTop: 12, color: uploadStatus === "Done" ? "green" : "#333" }}>
            {uploadStatus === "Done"
              ? `✓ ${chunksStored} chunk${chunksStored !== 1 ? "s" : ""} stored in your brain`
              : uploadStatus}
          </p>
        )}
      </div>

      {/* Query section */}
      <div style={{ background: "#f9f9f9", border: "1px solid #eee", borderRadius: 12, padding: 24 }}>
        <h2 style={{ fontSize: 16, marginBottom: 12 }}>Ask your brain</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleQuery()}
            placeholder="What is MemoryMint?"
            style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 14 }}
          />
          <button
            onClick={handleQuery}
            disabled={loading}
            style={{ padding: "8px 16px", borderRadius: 8, background: "#000", color: "#fff", border: "none", cursor: "pointer", fontSize: 14 }}
          >
            {loading ? "..." : "Ask ($0.001)"}
          </button>
        </div>
        {answer && (
  <div style={{ marginTop: 16, padding: 16, background: "#fff", borderRadius: 8, border: "1px solid #eee", fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
    {answer}
  </div>
)}
      </div>
    </div>
  );
}