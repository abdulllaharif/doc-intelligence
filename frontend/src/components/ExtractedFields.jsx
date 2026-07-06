import { useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

import { extractFields } from "../api/client.js";

const confidenceBadge = (c) => {
  if (c >= 0.85) return "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300";
  if (c >= 0.6) return "border border-amber-500/20 bg-amber-500/10 text-amber-300";
  return "border border-slate-500/20 bg-slate-500/10 text-slate-400";
};

export default function ExtractedFields({ document, onFieldsChange }) {
  const [extracting, setExtracting] = useState(false);
  const fields = document?.extracted_fields || [];

  const run = async () => {
    setExtracting(true);
    try {
      const { data } = await extractFields(document.id);
      onFieldsChange?.(data);
      toast.success(`Extracted ${data.length} fields`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Extraction failed");
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Extracted Fields
        </h3>
        <button
          type="button"
          className="btn-secondary"
          onClick={run}
          disabled={extracting}
        >
          {extracting ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {fields.length ? "Re-extract" : "Extract fields"}
        </button>
      </div>

      {fields.length === 0 ? (
        <div className="card p-6 text-center text-sm text-slate-400">
          No fields yet. Click{" "}
          <span className="font-medium text-slate-200">Extract fields</span> to run
          the AI extractor.
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-slate-400">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Field</th>
                <th className="px-4 py-2 text-left font-medium">Value</th>
                <th className="w-32 px-4 py-2 text-left font-medium">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {fields.map((f) => (
                <tr key={f.id} className="transition hover:bg-white/[0.03]">
                  <td className="px-4 py-2 font-medium text-slate-200">
                    {f.field_name}
                  </td>
                  <td className="px-4 py-2 text-slate-300">{f.field_value}</td>
                  <td className="px-4 py-2">
                    <span className={`badge ${confidenceBadge(f.confidence)}`}>
                      {(f.confidence * 100).toFixed(0)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
