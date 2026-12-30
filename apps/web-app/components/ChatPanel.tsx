"use client";

import { useChatStore, type Message } from "@/store/chatStore";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/* ---------- small inline icons (no icon-library version risk) ---------- */
const I = {
  close: <path d="M18 6 6 18M6 6l12 12" />,
  reset: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
  up: <path d="M12 19V5M5 12l7-7 7 7" />,
  copy: <><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />,
  brief: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" /></>,
  heart: <path d="M3 12h4l2-5 4 10 2-5h6" />,
  chat: <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" />,
  doc: <><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
};
type IconName = keyof typeof I;
const Icon = ({ name, size = 16, sw = 2.2 }: { name: IconName; size?: number; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[name]}</svg>
);

const SUGGESTIONS: { q: string; label: string; icon: IconName; c: string }[] = [
  { q: "What are his top skills?", label: "Top skills", icon: "spark", c: "#7C5CFF" },
  { q: "What is his most recent work experience?", label: "Recent work", icon: "brief", c: "#FF4D6D" },
  { q: "Tell me about the Heart Disease project.", label: "Heart Disease project", icon: "heart", c: "#D6314F" },
  { q: "How was the AI chat on this portfolio built?", label: "How this chat works", icon: "chat", c: "#5f8000" },
  { q: "Can you summarize his resume?", label: "Resume summary", icon: "doc", c: "#a87700" },
  { q: "What technologies does he use?", label: "Tech stack", icon: "code", c: "#118AB2" },
];

const spring = { type: "spring" as const, damping: 26, stiffness: 280 };

function MessageBubble({ msg, streaming }: { msg: Message; streaming: boolean }) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === "user";
  const copy = async () => {
    try { await navigator.clipboard.writeText(msg.content); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };
  return (
    <motion.div
      className={`cmsg ${isUser ? "user" : "ai"}${streaming ? " streaming" : ""}`}
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring}
    >
      {!isUser && <span className="cav" aria-hidden="true" />}
      <div className="cbub">
        {msg.content ? (
          <div className="md">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
          </div>
        ) : (
          <span className="ctyping" aria-label="Dhananjeyan's Personal Assistant is typing"><i /><i /><i /></span>
        )}
        {!isUser && msg.content && !streaming && (
          <button className="ccopy" onClick={copy} aria-label="Copy answer">
            <Icon name={copied ? "check" : "copy"} size={13} />
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function ChatPanel() {
  const { isOpen, setIsOpen, messages, addMessage, updateLastMessage, isStreaming, setStreaming, clearMessages } = useChatStore();
  const [input, setInput] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const stoppedRef = useRef(false);
  const stickRef = useRef(true);
  const sessionId = useRef(`session_${Date.now()}`);

  const close = useCallback(() => setIsOpen(false), [setIsOpen]);

  /* phones get a bottom sheet that slides up; desktop gets a card that springs out of the launcher */
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  /* open/close side effects: Esc, focus (not on touch — it would pop the keyboard), scroll lock on phones */
  useEffect(() => {
    document.documentElement.classList.toggle("chat-open", isOpen);
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setTimeout(() => inputRef.current?.focus(), 250);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  /* follow new tokens only while the reader is already at the bottom */
  useEffect(() => {
    const el = bodyRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [messages]);
  const onBodyScroll = () => {
    const el = bodyRef.current;
    if (el) stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  };

  /* auto-grow textarea */
  useEffect(() => {
    const ta = inputRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`;
  }, [input]);

  const send = async (text?: string) => {
    const query = (text ?? input).trim();
    if (!query || useChatStore.getState().isStreaming) return;
    setInput("");
    stickRef.current = true;
    stoppedRef.current = false;

    const history = useChatStore.getState().messages.filter((m) => m.content);
    addMessage({ role: "user", content: query });
    addMessage({ role: "ai", content: "" });
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 25000); // waiting for the first byte

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      const res = await fetch(`${apiUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, history, sessionId: sessionId.current }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      if (!res.body) throw new Error("No body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "", finished = false;
      while (!finished) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? ""; // keep a half-received line for the next chunk
        for (const line of lines) {
          if (line.startsWith("event: done")) { finished = true; break; }
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (!payload) continue;
          try {
            const data = JSON.parse(payload);
            if (data.content) updateLastMessage(data.content);
            else if (data.error) updateLastMessage(`\n\n_${data.error}_`);
          } catch { /* ignore keep-alive / partial frames */ }
        }
      }
    } catch (error) {
      const all = useChatStore.getState().messages;
      const last = all[all.length - 1];
      if (stoppedRef.current) {
        if (!last?.content) updateLastMessage("_Stopped._");
      } else if (controller.signal.aborted) {
        updateLastMessage("Sorry, the request timed out. Please try again.");
      } else {
        console.error(error);
        updateLastMessage("Sorry, I'm having trouble connecting right now. Please try again in a moment.");
      }
    } finally {
      clearTimeout(timeoutId);
      abortRef.current = null;
      setStreaming(false);
    }
  };

  const stop = () => { stoppedRef.current = true; abortRef.current?.abort(); };
  const reset = () => { if (isStreaming) stop(); clearMessages(); sessionId.current = `session_${Date.now()}`; inputRef.current?.focus(); };

  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => m.content));
  const followUps = SUGGESTIONS.filter((s) => !asked.has(s.q)).slice(0, 3);

  return (
    <>
      {/* floating launcher */}
      <button className={`orb-launch${isOpen ? " is-hidden" : ""}`} onClick={() => setIsOpen(true)} aria-label="Open Dhananjeyan's Personal Assistant" data-cursor="Ask">
        <span className="ol-ring" aria-hidden="true" />
        <span className="ol-orb" aria-hidden="true" />
        <span className="ol-tip">Ask me anything</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div className="chat-scrim" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.section
              className="chat"
              role="dialog"
              aria-modal="false"
              aria-label="Dhananjeyan's Personal Assistant"
              initial={phone ? { y: "100%" } : { opacity: 0, y: 40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={phone ? { y: "100%", transition: { duration: 0.3 } } : { opacity: 0, y: 30, scale: 0.94, transition: { duration: 0.2 } }}
              transition={spring}
              style={phone ? { originX: 0.5, originY: 1 } : { originX: 1, originY: 1 }}
            >
              <header className="chat-head">
                <span className="ch-blob a" /><span className="ch-blob b" />
                <span className="ch-grab" aria-hidden="true" />
                <div className="ch-id">
                  <span className="ch-orb" aria-hidden="true" />
                  <div>
                    <h3>Dhananjeyan&apos;s Personal Assistant</h3>
                    <p><i className={isStreaming ? "busy" : ""} />{isStreaming ? "thinking…" : "online · answers from his resume"}</p>
                  </div>
                </div>
                <div className="ch-actions">
                  {messages.length > 0 && (
                    <button className="ch-btn" onClick={reset} aria-label="Start a new chat" title="New chat"><Icon name="reset" /></button>
                  )}
                  <button className="ch-btn" onClick={close} aria-label="Close chat" title="Close"><Icon name="close" sw={2.5} /></button>
                </div>
              </header>

              <div className="chat-body" ref={bodyRef} onScroll={onBodyScroll} data-lenis-prevent="true" aria-live="polite">
                {messages.length === 0 ? (
                  <div className="cwelcome">
                    <motion.div className="cw-orb" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...spring, delay: 0.05 }} aria-hidden="true" />
                    <motion.h4 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
                      Hi, I&apos;m <span>Dhananjeyan&apos;s Personal Assistant</span>.
                    </motion.h4>
                    <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
                      Ask me anything about his work, skills, projects or experience.
                    </motion.p>
                    <motion.div className="cpipe" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} aria-label="How it works: search his resume, pick the relevant facts, then answer">
                      <span>search resume</span><b /><span>pick facts</span><b /><span>answer</span>
                    </motion.div>
                    <div className="csugs">
                      {SUGGESTIONS.map((s, i) => (
                        <motion.button
                          key={s.q}
                          className="csug"
                          style={{ "--c": s.c } as React.CSSProperties}
                          onClick={() => send(s.q)}
                          initial={{ opacity: 0, y: 14, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ ...spring, delay: 0.3 + i * 0.05 }}
                        >
                          <span className="cs-ico"><Icon name={s.icon} size={15} /></span>
                          {s.label}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((m, i) => (
                    <MessageBubble key={i} msg={m} streaming={isStreaming && i === messages.length - 1} />
                  ))
                )}
              </div>

              {messages.length > 0 && !isStreaming && followUps.length > 0 && (
                <div className="chat-follow">
                  {followUps.map((s) => (
                    <button key={s.q} className="cfollow" onClick={() => send(s.q)} style={{ "--c": s.c } as React.CSSProperties}>
                      <Icon name={s.icon} size={13} />{s.label}
                    </button>
                  ))}
                </div>
              )}

              <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  placeholder="Ask about skills, projects, experience…"
                  aria-label="Message Dhananjeyan's Personal Assistant"
                  maxLength={500}
                />
                {isStreaming ? (
                  <button type="button" className="csend stop" onClick={stop} aria-label="Stop answering"><span className="sq" /></button>
                ) : (
                  <button type="submit" className="csend" disabled={!input.trim()} aria-label="Send message"><Icon name="up" size={18} sw={2.6} /></button>
                )}
              </form>
              <p className="chat-note">Answers come from Dhananjeyan&apos;s resume &amp; projects. AI can make mistakes.</p>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
