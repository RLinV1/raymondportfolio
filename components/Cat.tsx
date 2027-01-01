"use client";

import { useEffect, useRef, useState } from "react";
import { FiRotateCcw, FiSend, FiX } from "react-icons/fi";
import { usePathname } from "next/navigation";
import { createGuide, welcome, type Answer } from "./portfolioGuide";
import { catRoute } from "./catRoute";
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

function Fish() {
  return (
    <svg viewBox="0 0 16 10" shapeRendering="crispEdges" aria-hidden>
      <path fill="#703e36" d="M1 4h1V3h2V2h2V1h4v2h1v1h1V3h2V2h2v7h-2V8h-2V7h-1v1H9v1H4V8H2V7H1Z" />
      <path fill="#ff973c" d="M2 4h2V3h3V2h2v1h1v1h1v1h2V4h1V3h1v5h-1V7h-1V6h-2v1H9v1H4V7H2Z" />
      <path fill="#ffcf63" d="M2 4h7v1h1v2H3V6H2zm11 1h2v1h-2z" />
      <path fill="#fff4c5" d="M4 3h4v1H4zM3 6h4v1h2v1H4V7H3z" />
      <path fill="#30243a" d="M4 4h1v2H4z" />
      <path fill="#ef692f" d="M7 5h3v1H8v1H7z" />
    </svg>
  );
}

export function Cat({ onPet }: { onPet: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => catRoute(host.current!), []);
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
    <div
      ref={host}
      className="cat-route"
      role="group"
      aria-label="Cat platformer"
      aria-describedby="cat-controls"
    >
      <span id="cat-controls" className="cat-controls">
        <kbd>A</kbd>
        <kbd>D</kbd> move <kbd>W</kbd> or <kbd>Space</kbd> jump <kbd>S</kbd> drop <kbd>Esc</kbd> auto
      </span>
      <div className="fish-score">
        <Fish />
        <span role="status" aria-atomic="true" />
        <button type="button" aria-label="Play again" title="Bring the fish back">
          <FiRotateCcw />
        </button>
      </div>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          type="button"
          key={i}
          className="cat-ledge"
          aria-label={"Jump to platform " + i}
          title="Jump here"
        >
          <span className="cat-fish" aria-hidden>
            <Fish />
          </span>
          <svg viewBox="0 0 36 12" shapeRendering="crispEdges" aria-hidden>
            <path fill="var(--rock)" d="M1 3h34v3h-3v2h-5v2h-8v2h-7V9H6V7H3V6H1Z" />
            <path fill="var(--edge)" d="M1 3h34v2h-9v2h-4V5H11v1H4V5H1Z" />
            <path fill="var(--moss)" d="M0 2h5V1h4V0h2v2h17V1h4v1h4v2H0Z" />
            <path fill="#fff2ba" d="M4 2h5v1H4zm11 0h8v1h-8zm15 0h2v1h-2z" />
          </svg>
        </button>
      ))}
      <div className="lake-cat roaming" data-happy={happy} data-motion="rest">
        <button type="button" aria-label="Pet the cat and ask about Raymond" onClick={pet}>
          <span className="cat-direction">
            <svg className="cat-legs" viewBox="0 0 50 44" shapeRendering="crispEdges" aria-hidden>
              <path className="rear-paw" fill="#111624" d="M20 31h7v4h2v5h-4v1h-3v-4h-2Z" />
              <path className="front-paw" fill="#111624" d="M14 30h6v7h-2v4h-6v-5h2Z" />
            </svg>
            <span className="cat-coat" />
            <span className="cat-profile" />
            <svg className="cat-look" viewBox="0 0 50 44" shapeRendering="crispEdges" aria-hidden>
              <path
                fill="#111624"
                d="M11 2h1v2h2v2h2v2h1v2h3V8h1V6h2V4h2V3h1v7h1v10h-2v2h-2v2h-9v-2h-3v-2H9V10h1V6h1Z"
              />
              <path fill="#aa7074" d="M12 6h1v2h1v2h1v1h-4V8h1zm12 1h1v4h-4v-1h1V9h1V8h1Z" />
              <g className="peek-eyes" fill="#f3dfb4">
                <path
                  d={
                    happy
                      ? "M11 16v-2h1v-1h2v1h1v2h-1v-1h-2v1zm9 0v-2h1v-1h2v1h1v2h-1v-1h-2v1z"
                      : "M12 14h2v3h-2zm8 0h2v3h-2Z"
                  }
                />
              </g>
              <path fill="#b9847e" d="M15 18h2v1h-2Z" />
              <path fill="#40455b" d="M6 18h5v1H6zm2 2h3v1H8zm15-2h5v1h-5zm0 2h4v1h-4Z" />
            </svg>
          </span>
          {happy && (
            <svg className="cat-heart" viewBox="0 0 9 8" aria-hidden>
              <path fill="#ff96ab" d="M1 0h3v1h1V0h3v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" />
              <path fill="#ffedf2" d="M1 1h2v1H2v1H1z" />
            </svg>
          )}
        </button>
      </div>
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
