import axios from "axios";

// In dev, Vite proxies /api to http://localhost:8000 (see vite.config.js).
// In prod, set VITE_API_BASE_URL to your backend origin.
const baseURL = import.meta.env.VITE_API_BASE_URL || "";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

// ---------- Documents ----------

export const uploadDocument = (file, onUploadProgress) => {
  const form = new FormData();
  form.append("file", file);
  return api.post("/api/documents/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress,
  });
};

export const listDocuments = (search) =>
  api.get("/api/documents", { params: search ? { search } : {} });

export const getDocument = (id) => api.get(`/api/documents/${id}`);

export const deleteDocument = (id) => api.delete(`/api/documents/${id}`);

// ---------- AI ----------

export const summarizeDocument = (id) => api.post(`/api/ai/${id}/summarize`);

export const extractFields = (id) => api.post(`/api/ai/${id}/extract`);

export const askQuestion = (id, question) =>
  api.post(`/api/ai/${id}/ask`, { question });

// ---------- Notes ----------

export const listNotes = (documentId) => api.get(`/api/notes/${documentId}`);

export const createNote = (documentId, content) =>
  api.post(`/api/notes/${documentId}`, { content });

export const updateNote = (noteId, content) =>
  api.put(`/api/notes/${noteId}`, { content });

export const deleteNote = (noteId) => api.delete(`/api/notes/${noteId}`);
