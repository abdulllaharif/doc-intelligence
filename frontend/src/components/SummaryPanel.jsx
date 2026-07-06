import { useEffect, useState } from "react";
import { RefreshCw, Save } from "lucide-react";
import toast from "react-hot-toast";

import { summarizeDocument } from "../api/client.js";

export default function SummaryPanel({ document, onSummaryChange }) {
  const [text, setText] = useState(document?.summary || "");
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    setText(document?.summary || "");
  }, [document?.id, document?.summary]);

  const regenerate = async () => {
    setRegenerating(true);
    try {
      const { data } = await summarizeDocument(document.id);
      setText(data.summary);
      onSummaryChange?.(data.summary);
      toast.success("Summary regenerated");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to regenerate");
    } finally {
      setRegenerating(false);
    }
  };

  const dirty = text !== (document?.summary || "");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          AI Summary
        </h3>
        <button
          type="button"
          className="btn-secondary"
          onClick={regenerate}
          disabled={regenerating}
        >
          <RefreshCw className={`h-4 w-4 ${regenerating ? "animate-spin" : ""}`} />
          Regenerate
        </button>
      </div>

      <textarea
        className="input min-h-[200px] font-normal leading-relaxed"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="No summary yet. Click Regenerate to create one."
      />

      {dirty && (
        <div className="flex justify-end">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              onSummaryChange?.(text);
              toast.success("Saved locally");
            }}
          >
            <Save className="h-4 w-4" />
            Save edits
          </button>
        </div>
      )}
    </div>
  );
}
