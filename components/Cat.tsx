"use client";

import { useEffect, useRef, useState } from "react";
import { FiSend, FiX } from "react-icons/fi";
import { usePathname } from "next/navigation";
import { createGuide, welcome, type Answer } from "./portfolioGuide";
import "./cat.css";

function Face({ happy = false }: { happy?: boolean }) {
  return (
    <svg className="cat-face" viewBox="0 0 24 22" aria-hidden="true" shapeRendering="crispEdges">
      <path
        fill="#111624"
        d="M2 2h2v1h1v1h1v1h1v1h1v1h8V6h1V5h1V4h1V3h1V2h2v9h1v7h-2v2h-4v1H7v-1H3v-2H1v-7h1z"
      />
      <path fill="#c47b82" d="M4 6v4h4V9H7V8H6V7H5V6zm16 0v4h-4V9h1V8h1V7h1V6z" />
      {happy ? (
        <path fill="#ffe7ad" d="M5 15v-2h1v-1h3v1h1v2H9v-1H6v1zm9 0v-2h1v-1h3v1h1v2h-1v-1h-3v1z" />
      ) : (
        <g className="cat-eyes" fill="#ffe8b0">
          <path d="M6 12h3v4H6zm9 0h3v4h-3z" />
        </g>
      )}
      <path fill="#ffad9b" d="M11 16h2v1h-2z" />
      <path fill="#614657" d="M3 16h3v1H3zm15 0h3v1h-3z" />
      <path fill="#aeb7cc" d="M10 18h1v1h-1zm3 0h1v1h-1z" />
    </svg>
  );
}

export function Cat({ onPet }: { onPet: () => void }) {
  const [happy, setHappy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  function pet() {
    clearTimeout(timer.current);
    setHappy(true);
    timer.current = setTimeout(() => setHappy(false), 1600);
    onPet();
  }
  return (
    <div className="lake-cat roaming" data-happy={happy}>
      <button type="button" aria-label="Pet the cat and ask about Raymond" onClick={pet}>
        <span className="cat-direction">
          <span className="cat-coat" />
          <span className="cat-profile" />
          <span className="cat-look">
            <Face happy={happy} />
          </span>
          <span className="cat-paw front-paw" />
          <span className="cat-paw rear-paw" />
        </span>
        {happy && (
          <svg className="cat-heart" viewBox="0 0 9 8" aria-hidden>
            <path fill="#ff96ab" d="M1 0h3v1h1V0h3v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" />
            <path fill="#ffedf2" d="M1 1h2v1H2v1H1z" />
          </svg>
        )}
      </button>
    </div>
  );
}

export function CatChat({ open, setOpen }: { open: boolean; setOpen: (value: boolean) => void }) {
  const [answer] = useState(() => createGuide());
  const [messages, setMessages] = useState<(Answer & { question: string })[]>([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const launcher = useRef<HTMLButtonElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const path = usePathname();
  const last = messages.at(-1);
  useEffect(() => {
    setOpen(false);
  }, [path, setOpen]);
  useEffect(() => {
    if (!open) return;
    if (matchMedia("(pointer: fine)").matches) field.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
        setOpen(false);
        launcher.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open, setOpen]);
  useEffect(() => {
    if (!typing || !last) return;
    const delay = Math.min(1200, 550 + last.text.length * 5);
    const timer = window.setTimeout(() => setTyping(false), delay);
    return () => window.clearTimeout(timer);
  }, [last, typing]);
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [messages, open, typing]);
  function ask(text: string) {
    if (!text.trim() || typing) return;
    setTyping(true);
    setMessages([...messages.slice(-19), { question: text.trim(), ...answer(text, last?.topic) }]);
    setInput("");
  }
  return (
    <aside className="cat-guide print:hidden" aria-label="Portfolio guide">
      {open && (
        <section id="guide-chat" className="guide-chat">
          <header>
            <span className="cat-avatar">
              <Face happy={!!last} />
            </span>
            <div>
              <strong>Raymond’s cat</strong>
              <small>Scripted portfolio guide</small>
            </div>
            <button
              aria-label="Close chat"
              onClick={() => {
                setOpen(false);
                launcher.current?.focus();
              }}
            >
              <FiX />
            </button>
          </header>
          <div ref={thread} className="guide-thread" role="log" aria-live="polite">
            <p className="guide-reply">Meow! Ask me about Raymond.</p>
            {messages.map(({ question, text, links }, i) => (
              <div key={i}>
                <p className="guide-question">{question}</p>
                {typing && i === messages.length - 1 ? (
                  <div className="guide-reply guide-typing">
                    <span className="sr-only">The cat is typing</span>
                    <i />
                    <i />
                    <i />
                  </div>
                ) : (
                  <div className="guide-reply">
                    <p>{text}</p>
                    {links?.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target={link.href.startsWith("https:") ? "_blank" : undefined}
                        rel="noreferrer"
                        onClick={() => setOpen(false)}
                      >
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="guide-prompts">
            {((typing ? messages.at(-2) : last)?.prompts ?? welcome).map((q) => (
              <button key={q} disabled={typing} onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              ref={field}
              placeholder="Ask about Raymond…"
              value={input}
              maxLength={240}
              aria-label="Question for the cat"
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" aria-label="Send question" disabled={typing || !input.trim()}>
              <FiSend />
            </button>
          </form>
        </section>
      )}
      <button
        className="cat-launcher"
        ref={launcher}
        aria-expanded={open}
        aria-label="Chat with Raymond’s cat"
        onClick={() => setOpen(!open)}
      >
        <Face happy={open} />
        <span>Ask the cat</span>
      </button>
    </aside>
  );
}
