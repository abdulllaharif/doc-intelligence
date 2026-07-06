import { Link } from "react-router-dom";
import {
  FileText,
  FileSpreadsheet,
  FileImage,
  File as FileIcon,
  Trash2,
} from "lucide-react";

const TYPE_META = {
  pdf: { Icon: FileText, color: "text-red-300", label: "PDF" },
  word: { Icon: FileText, color: "text-blue-300", label: "Word" },
  excel: { Icon: FileSpreadsheet, color: "text-emerald-300", label: "Excel" },
  image: { Icon: FileImage, color: "text-fuchsia-300", label: "Image" },
};

const STATUS_BADGE = {
  pending: "border border-slate-500/20 bg-slate-500/10 text-slate-300",
  processing: "border border-blue-500/20 bg-blue-500/10 text-blue-300",
  done: "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  failed: "border border-red-500/20 bg-red-500/10 text-red-300",
};

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const snippet = (text, max = 140) => {
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max).trim()}…` : text;
};

export default function DocumentCard({ doc, onDelete }) {
  const meta = TYPE_META[doc.file_type] || {
    Icon: FileIcon,
    color: "text-slate-300",
    label: doc.file_type,
  };
  const { Icon } = meta;

  return (
    <div className="card group/card flex flex-col gap-3 p-4 transition-all hover:-translate-y-0.5 hover:border-white/20">
      <div className="flex items-start justify-between gap-2">
        <Link
          to={`/document/${doc.id}`}
          className="group flex min-w-0 flex-1 items-start gap-3"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
            <Icon className={`h-5 w-5 ${meta.color}`} />
          </div>
          <div className="min-w-0">
            <div className="truncate font-medium text-white transition group-hover:text-purple-300">
              {doc.filename}
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              {meta.label} · {formatDate(doc.created_at)}
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => onDelete?.(doc)}
          className="btn-ghost !p-1.5 hover:!text-red-300"
          title="Delete document"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <p className="min-h-[2.5rem] text-sm text-slate-300">
        {doc.summary ? (
          snippet(doc.summary)
        ) : (
          <span className="italic text-slate-500">No summary yet.</span>
        )}
      </p>

      <div className="flex items-center justify-between">
        <span className={`badge ${STATUS_BADGE[doc.status] || STATUS_BADGE.pending}`}>
          {doc.status}
        </span>
        <Link
          to={`/document/${doc.id}`}
          className="text-xs font-medium text-purple-400 transition hover:text-purple-300"
        >
          Open →
        </Link>
      </div>
    </div>
  );
}
