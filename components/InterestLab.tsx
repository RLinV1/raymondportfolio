import { useState, useEffect } from "react";
import { FiSend, FiRotateCcw } from "react-icons/fi";
import { createGuide, type Answer } from "./portfolioGuide";
import { DigitLab } from "./DigitLab";
import { ShardLab } from "./ShardLab";

const programs = {
  Java: `class Score {
  public static void main(String[] args) {
    int baskets = 3;
    System.out.println(baskets * 2);
  }
}`,
  Python: `def score(baskets):
    return baskets * 2

print(score(3))`,
  C: `#include <stdio.h>

int main(void) {
  int baskets = 3;
  printf("%d\\n", baskets * 2);
  return 0;
}`,
  JavaScript: `function score(baskets) {
  return baskets * 2;
}

console.log(score(3));`,
  Go: `package main

import "fmt"

func main() {
  baskets := 3
  fmt.Println(baskets * 2)
}`,
};

function Terminal({ source }: { source: string }) {
  const [length, setLength] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLength(source.length);
      return;
    }
    let index = 0;
    const timer = window.setInterval(() => {
      setLength(++index);
      if (index === source.length) window.clearInterval(timer);
    }, 31);
    return () => clearInterval(timer);
  }, [source]);
  return (
    <div className="typing-terminal">
      <pre aria-hidden>
        <code>
          {source
            .slice(0, length)
            .split(
              /(\b(?:class|public|static|void|int|return|def|func|function|package|import|const|print|printf|console|fmt|main)\b|\d+)/,
            )
            .map((part, i) => (i % 2 ? <span key={i}>{part}</span> : part))}
          <i />
        </code>
      </pre>
      <pre className="sr-only">{source}</pre>
      <div className="lab-result" role="status">
        {length >= source.length ? "Output → 6" : "Typing…"}
      </div>
    </div>
  );
}

function CodeLab() {
  const [lang, setLang] = useState<keyof typeof programs>("Java");
  const [run, setRun] = useState(0);
  return (
    <>
      <div className="lab-actions">
        {(Object.keys(programs) as (keyof typeof programs)[]).map((l) => (
          <button key={l} aria-pressed={l === lang} onClick={() => setLang(l)}>
            {l}
          </button>
        ))}
        <button aria-label="Replay typing" onClick={() => setRun(run + 1)}>
          <FiRotateCcw />
        </button>
      </div>
      <Terminal key={lang + run} source={programs[lang]} />
    </>
  );
}

function Robot({ spin }: { spin: () => void }) {
  const [ask] = useState(() => createGuide(true));
  const [query, setQuery] = useState("");
  const [reply, setReply] = useState<Answer>({ text: "Ask me about AI or Raymond’s work." });
  const [question, setQuestion] = useState("");
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), 760);
    return () => clearTimeout(timer);
  }, [waiting]);
  function send(value: string) {
    if (!value.trim() || waiting) return;
    spin();
    setWaiting(true);
    setQuestion(value.trim());
    setReply(ask(value, reply.topic));
    setQuery("");
  }
  return (
    <div className="robot-chat">
      <div className="robot-turn" aria-live="polite">
        {question && <p>{question}</p>}
        {waiting ? (
          <div className="guide-typing">
            <span className="sr-only">Thinking</span>
            <i />
            <i />
            <i />
          </div>
        ) : (
          <p>{reply.text}</p>
        )}
      </div>
      <div className="lab-actions">
        {["AI projects", "What’s an agent?", "Explain ML"].map((value) => (
          <button disabled={waiting} key={value} onClick={() => send(value)}>
            {value}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(query);
        }}
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask the robot…"
          aria-label="Ask the robot"
          maxLength={140}
        />
        <button aria-label="Send to robot" disabled={!query.trim() || waiting}>
          <FiSend />
        </button>
      </form>
    </div>
  );
}
export const labs = {
  "AI & Machine Learning": "Ask the robot",
  Network: "Digit recognition",
  Languages: "Three baskets",
  Database: "Consistent hashing",
};
export function InterestLab({ name, spin }: { name: keyof typeof labs; spin: () => void }) {
  return (
    <div className="interest-lab">
      <header>
        <span className="lab-led" />
        {labs[name]}
      </header>
      {name === "Network" ? (
        <DigitLab />
      ) : name === "Database" ? (
        <ShardLab />
      ) : name === "Languages" ? (
        <CodeLab />
      ) : (
        <Robot spin={spin} />
      )}
    </div>
  );
}
