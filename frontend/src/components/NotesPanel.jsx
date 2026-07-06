import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import toast from "react-hot-toast";

import { createNote, deleteNote, listNotes, updateNote } from "../api/client.js";

const formatWhen = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function NotesPanel({ documentId }) {
  const [notes, setNotes] = useState([]);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null); // note id being edited
  const [editText, setEditText] = useState("");

  useEffect(() => {
    let mounted = true;
    listNotes(documentId)
      .then(({ data }) => mounted && setNotes(data))
      .catch(() => mounted && toast.error("Failed to load notes"));
    return () => {
      mounted = false;
    };
  }, [documentId]);

  const add = async (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setAdding(true);
    try {
      const { data } = await createNote(documentId, draft.trim());
      setNotes((prev) => [data, ...prev]);
      setDraft("");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to add note");
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (note) => {
    setEditing(note.id);
    setEditText(note.content);
  };

  const saveEdit = async () => {
    if (!editText.trim()) return;
    try {
      const { data } = await updateNote(editing, editText.trim());
      setNotes((prev) => prev.map((n) => (n.id === data.id ? data : n)));
      setEditing(null);
      setEditText("");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this note?")) return;
    try {
      await deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to delete");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Notes
        </h3>
        <span className="text-xs text-slate-500">{notes.length} total</span>
      </div>

      <form onSubmit={add} className="space-y-2">
        <textarea
          className="input min-h-[80px]"
          placeholder="Add a note about this document..."
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button
          type="submit"
          className="btn-primary w-full justify-center"
          disabled={adding || !draft.trim()}
        >
          <Plus className="h-4 w-4" />
          Add note
        </button>
      </form>

      <div className="space-y-2">
        {notes.length === 0 ? (
          <div className="py-4 text-center text-sm italic text-slate-500">
            No notes yet.
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-3 transition hover:bg-white/[0.06]"
            >
              {editing === note.id ? (
                <div className="space-y-2">
                  <textarea
                    className="input min-h-[80px]"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      className="btn-ghost !p-1.5"
                      onClick={() => {
                        setEditing(null);
                        setEditText("");
                      }}
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className="btn-primary !p-1.5"
                      onClick={saveEdit}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="whitespace-pre-wrap text-sm text-slate-200">
                    {note.content}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      {formatWhen(note.updated_at)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className="btn-ghost !p-1.5"
                        onClick={() => startEdit(note)}
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="btn-ghost !p-1.5 hover:!text-red-300"
                        onClick={() => remove(note.id)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
