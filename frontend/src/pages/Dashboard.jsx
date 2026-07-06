import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Upload as UploadIcon, FileText, FileSpreadsheet, FileImage, Files } from "lucide-react";
import toast from "react-hot-toast";

import { deleteDocument, listDocuments } from "../api/client.js";
import DocumentCard from "../components/DocumentCard.jsx";
import SearchBar from "../components/SearchBar.jsx";

const STAT_ICONS = {
  total: Files,
  pdf: FileText,
  word: FileText,
  excel: FileSpreadsheet,
  image: FileImage,
};

const STAT_TINT = {
  total: "text-purple-300",
  pdf: "text-red-300",
  word: "text-blue-300",
  excel: "text-emerald-300",
  image: "text-fuchsia-300",
};

export default function Dashboard() {
  const [docs, setDocs] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Debounced search
  useEffect(() => {
    setLoading(true);
    const handle = setTimeout(() => {
      listDocuments(query)
        .then(({ data }) => setDocs(data))
        .catch(() => toast.error("Failed to load documents"))
        .finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(handle);
  }, [query]);

  const stats = useMemo(() => {
    const byType = docs.reduce((acc, d) => {
      acc[d.file_type] = (acc[d.file_type] || 0) + 1;
      return acc;
    }, {});
    return {
      total: docs.length,
      pdf: byType.pdf || 0,
      word: byType.word || 0,
      excel: byType.excel || 0,
      image: byType.image || 0,
    };
  }, [docs]);

  const handleDelete = async (doc) => {
    if (!confirm(`Delete "${doc.filename}"? This cannot be undone.`)) return;
    try {
      await deleteDocument(doc.id);
      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      toast.success("Document deleted");
    } catch {
      toast.error("Failed to delete document");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Documents</h1>
          <p className="mt-1 text-sm text-slate-400">
            Upload, search, and analyze your documents with AI.
          </p>
        </div>
        <Link to="/upload" className="btn-primary">
          <UploadIcon className="h-4 w-4" />
          Upload
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatTile label="Total" value={stats.total} type="total" />
        <StatTile label="PDF" value={stats.pdf} type="pdf" />
        <StatTile label="Word" value={stats.word} type="word" />
        <StatTile label="Excel" value={stats.excel} type="excel" />
        <StatTile label="Images" value={stats.image} type="image" />
      </div>

      <SearchBar value={query} onChange={setQuery} />

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-400">Loading…</div>
      ) : docs.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-purple-500/20 via-blue-500/20 to-cyan-400/20">
            <Files className="h-6 w-6 text-purple-300" />
          </div>
          <p className="font-medium text-white">No documents yet</p>
          <p className="mt-1 text-sm text-slate-400">
            Upload your first document to get started.
          </p>
          <Link to="/upload" className="btn-primary mt-5 inline-flex">
            <UploadIcon className="h-4 w-4" />
            Upload document
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {docs.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

function StatTile({ label, value, type }) {
  const Icon = STAT_ICONS[type] || Files;
  const tint = STAT_TINT[type] || "text-slate-300";
  return (
    <div className="card flex items-center gap-3 p-4 transition hover:border-white/20">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-gradient-to-br from-purple-500/15 via-blue-500/15 to-cyan-400/15">
        <Icon className={`h-5 w-5 ${tint}`} />
      </div>
      <div>
        <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
        <div className="text-xl font-semibold text-white">{value}</div>
      </div>
    </div>
  );
}
