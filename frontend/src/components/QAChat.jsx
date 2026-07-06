import { useEffect, useRef, useState } from "react";
import { Send, Bot, User } from "lucide-react";
import toast from "react-hot-toast";

import { askQuestion } from "../api/client.js";

export default function QAChat({ documentId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scrollerRef = useRef(null);

  useEffect(() => {
    scrollerRef.current?.scrollTo({
      top: scrollerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, pending]);

  const submit = async (e) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || pending) return;

    setInput("");
    setMessages((m) => [...m, { role: "user", content: q }]);
    setPending(true);
    try {
      const { data } = await askQuestion(documentId, q);
      setMessages((m) => [...m, { role: "assistant", content: data.answer }]);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to get answer");
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Sorry, I couldn't answer that.", error: true },
      ]);
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex h-[480px] flex-col">
      <div ref={scrollerRef} className="card flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && !pending && (
          <div className="py-12 text-center text-sm text-slate-400">
            Ask a question about this document.
            <div className="mt-2 text-xs text-slate-500">
              e.g. "What is the total amount?" or "Who are the parties involved?"
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <Message key={i} role={m.role} content={m.content} error={m.error} />
        ))}

        {pending && <Message role="assistant" content="Thinking…" loading />}
      </div>

      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input
          type="text"
          className="input"
          placeholder="Ask a question about the document..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={pending}
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={pending || !input.trim()}
        >
          <Send className="h-4 w-4" />
          Send
        </button>
      </form>
    </div>
  );
}

function Message({ role, content, error, loading }) {
  const isUser = role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser
            ? "bg-gradient-to-br from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/30"
            : "border border-white/10 bg-white/[0.05] text-purple-300"
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div
        className={`max-w-[80%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm ${
          isUser
            ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-600/20"
            : error
            ? "border border-red-500/20 bg-red-500/10 text-red-300"
            : "border border-white/10 bg-white/[0.05] text-slate-200"
        } ${loading ? "italic !text-slate-400" : ""}`}
      >
        {content}
      </div>
    </div>
  );
}
