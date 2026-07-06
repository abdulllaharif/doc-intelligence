import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FileText,
  Trash2,
  ListChecks,
  MessageSquare,
  ScrollText,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import { deleteDocument, getDocument } from "../api/client.js";
import SummaryPanel from "../components/SummaryPanel.jsx";
import ExtractedFields from "../components/ExtractedFields.jsx";
import QAChat from "../components/QAChat.jsx";
import NotesPanel from "../components/NotesPanel.jsx";

const TABS = [
  { id: "summary", label: "Summary", Icon: ScrollText },
  { id: "fields", label: "Extracted Fields", Icon: ListChecks },
  { id: "qa", label: "Q&A", Icon: MessageSquare },
];

const STATUS_BADGE = {
  pending: "border border-slate-500/20 bg-slate-500/10 text-slate-300",
  processing: "border border-blue-500/20 bg-blue-500/10 text-blue-300",
  done: "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  failed: "border border-red-500/20 bg-red-500/10 text-red-300",
};

export default function Document() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("summary");
  const pollRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const { data } = await getDocument(id);
      setDoc(data);
      return data;
    } catch {
      toast.error("Failed to load document");
      return null;
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Initial load
  useEffect(() => {
    load();
  }, [load]);

  // Poll while the doc is still being processed
  useEffect(() => {
    if (!doc) return;
    const isInflight = doc.status === "pending" || doc.status === "processing";
    if (!isInflight) {
      if (pollRef.current) clearInterval(pollRef.current);
      return;
    }
    pollRef.current = setInterval(load, 2500);
    return () => clearInterval(pollRef.current);
  }, [doc?.status, load]);

  const handleDelete = async () => {
    if (!confirm(`Delete "${doc.filename}"? This cannot be undone.`)) return;
    try {
      await deleteDocument(id);
      toast.success("Document deleted");
      navigate("/dashboard");
    } catch {
      toast.error("Failed to delete document");
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-400">Loading…</div>;
  }
  if (!doc) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-300">Document not found.</p>
        <Link to="/dashboard" className="btn-secondary mt-4 inline-flex">
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
      </div>
    );
  }

  const inflight = doc.status === "pending" || doc.status === "processing";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-purple-500/20 via-blue-500/20 to-cyan-400/20">
              <FileText className="h-5 w-5 text-purple-300" />
            </div>
            <h1 className="truncate text-xl font-semibold text-white">{doc.filename}</h1>
            <span
              className={`badge ${STATUS_BADGE[doc.status] || STATUS_BADGE.pending}`}
            >
              {inflight && <Loader2 className="h-3 w-3 animate-spin" />}
              {doc.status}
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {doc.file_type.toUpperCase()} · uploaded{" "}
            {new Date(doc.created_at).toLocaleString()}
          </div>
        </div>
        <button
          type="button"
          className="btn-secondary !text-red-300 hover:!text-red-200 hover:!border-red-500/30 hover:!bg-red-500/10"
          onClick={handleDelete}
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Left panel (60%) */}
        <div className="space-y-4 lg:col-span-3">
          <div className="flex gap-1 border-b border-white/10">
            {TABS.map(({ id: tabId, label, Icon }) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`-mb-px flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition ${
                  activeTab === tabId
                    ? "border-purple-500 text-white"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          {activeTab === "summary" && (
            <SummaryPanel
              document={doc}
              onSummaryChange={(summary) => setDoc((d) => ({ ...d, summary }))}
            />
          )}
          {activeTab === "fields" && (
            <ExtractedFields
              document={doc}
              onFieldsChange={(fields) =>
                setDoc((d) => ({ ...d, extracted_fields: fields }))
              }
            />
          )}
          {activeTab === "qa" &&
            (doc.raw_text ? (
              <QAChat documentId={doc.id} />
            ) : (
              <div className="card p-6 text-center text-sm text-slate-400">
                Q&A becomes available once processing finishes.
              </div>
            ))}
        </div>

        {/* Right panel (40%) */}
        <div className="lg:col-span-2">
          <div className="card p-4">
            <NotesPanel documentId={doc.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
