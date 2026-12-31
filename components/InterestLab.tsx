import { useState, useEffect } from "react";
import { FiSend, FiRotateCcw } from "react-icons/fi";
import { createGuide, type Answer } from "./portfolioGuide";
import type { Lab, ControlProps } from "./labState";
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

function CodeLab({ show, fallback }: ControlProps & { fallback: boolean }) {
  const [lang, setLang] = useState<keyof typeof programs>("Java");
  const [run, setRun] = useState(0);
  useEffect(() => show({ name: "Languages", source: programs[lang], language: lang }), [lang, run, show]);
  return (
    <>
      <pre className={fallback ? "code-fallback" : "sr-only"}>
        {programs[lang]}
        {"\nOutput → 6"}
      </pre>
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
    </>
  );
}

function Robot({ show }: ControlProps) {
  const [ask] = useState(() => createGuide(true));
  const [query, setQuery] = useState("");
  const [reply, setReply] = useState<Answer>({ text: "Ask me about AI or Raymond’s work." });
  const [question, setQuestion] = useState("");
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    show({ name: "AI & Machine Learning", mode: waiting ? "thinking" : question ? "talking" : "idle" });
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), 760);
    return () => clearTimeout(timer);
  }, [waiting, question, show]);
  function send(value: string) {
    if (!value.trim() || waiting) return;

    setWaiting(true);
    setQuestion(value.trim());
    setReply(ask(value, reply.topic));
    setQuery("");
  }
  return (
    <div className="robot-chat">
      <div className="robot-turn" aria-live="polite">
        {question && <span className="sr-only">{question}</span>}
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
export function InterestLab({ name, show, fallback }: ControlProps & { name: Lab; fallback: boolean }) {
  switch (name) {
    case "Network":
      return <DigitLab show={show} />;
    case "Database":
      return <ShardLab show={show} />;
    case "Languages":
      return <CodeLab show={show} fallback={fallback} />;
    case "AI & Machine Learning":
      return <Robot show={show} />;
  }
}
