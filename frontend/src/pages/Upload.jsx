import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useNavigate } from "react-router-dom";
import { UploadCloud, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { uploadDocument } from "../api/client.js";

const ACCEPTED = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
};

export default function Upload() {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(""); // "uploading" | "processing"

  const onDrop = useCallback(
    async (accepted) => {
      const file = accepted[0];
      if (!file) return;

      setUploading(true);
      setStage("uploading");
      setProgress(0);

      try {
        const { data } = await uploadDocument(file, (evt) => {
          if (!evt.total) return;
          setProgress(Math.round((evt.loaded * 100) / evt.total));
        });
        setStage("processing");
        toast.success("Uploaded — AI is processing the document.");
        // Backend kicks off background processing; navigate to the doc page
        // where the user can watch status flip to "done".
        navigate(`/document/${data.id}`);
      } catch (err) {
        // Surface a useful message: network failure vs HTTP error from the server.
        // err.response is set when the server replied; absent on network/CORS errors.
        let msg;
        if (err.response) {
          msg =
            err.response.data?.detail ||
            `Upload failed (HTTP ${err.response.status})`;
        } else if (err.request) {
          msg =
            "Can't reach the backend. Is it running on http://localhost:8000?";
        } else {
          msg = err.message || "Upload failed";
        }
        console.error("Upload error:", err);
        toast.error(msg);
      } finally {
        setUploading(false);
      }
    },
    [navigate]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } =
    useDropzone({
      accept: ACCEPTED,
      multiple: false,
      onDrop,
      disabled: uploading,
    });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Upload a document</h1>
        <p className="mt-1 text-sm text-slate-400">
          PDF, Word (.docx), Excel (.xlsx), or image (PNG/JPG).
        </p>
      </div>

      <div
        {...getRootProps()}
        className={`card cursor-pointer border-2 border-dashed p-12 text-center transition-all
          ${
            isDragActive
              ? "border-purple-400 bg-purple-500/10"
              : "border-white/10 hover:border-purple-400/50 hover:bg-white/[0.07]"
          }
          ${uploading ? "cursor-not-allowed opacity-80" : ""}`}
      >
        <input {...getInputProps()} />

        {uploading ? (
          <div className="space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-purple-500/20 via-blue-500/20 to-cyan-400/20">
              <Loader2 className="h-7 w-7 animate-spin text-purple-300" />
            </div>
            <div className="font-medium text-white">
              {stage === "uploading" ? "Uploading…" : "Starting AI processing…"}
            </div>
            <div className="mx-auto h-2 max-w-sm overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="text-xs text-slate-400">{progress}%</div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-purple-500/20 via-blue-500/20 to-cyan-400/20">
              <UploadCloud className="h-7 w-7 text-purple-300" />
            </div>
            <div className="font-medium text-white">
              {isDragActive
                ? "Drop the file here"
                : "Drag & drop a file, or click to browse"}
            </div>
            <div className="text-xs text-slate-500">
              Max one file at a time · processed automatically with AI after upload
            </div>
          </div>
        )}
      </div>

      {fileRejections.length > 0 && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300 backdrop-blur">
          {fileRejections[0].errors[0]?.message || "File type not supported."}
        </div>
      )}
    </div>
  );
}
