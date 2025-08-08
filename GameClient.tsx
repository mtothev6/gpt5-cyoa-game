"use client";

import { useEffect, useRef, useState } from "react";

type Choice = { id: string; text: string };
type Turn = { role: "user" | "assistant"; content: string };

export default function GameClient() {
  const [theme, setTheme] = useState("A stormy night in Munich; neo-noir vibe; light horror, PG-13.");
  const [history, setHistory] = useState<Turn[]>([]);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: "smooth" });
  }, [history]);

  async function startGame() {
    setHistory([]);
    setChoices([]);
    await nextTurn(null);
  }

  async function nextTurn(choiceId: string | null) {
    setLoading(true);
    try {
      const res = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme, history, choiceId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      setHistory((prev) => [...prev, { role: "assistant", content: data.scene }]);
      setChoices(data.choices || []);
    } catch (e: any) {
      alert(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{maxWidth: 860, margin: "0 auto", padding: 24}}>
      <h1 style={{marginTop: 0}}>Choose‑Your‑Own‑Adventure (GPT‑5)</h1>
      <p style={{opacity: 0.8, marginTop: -8}}>Type a vibe, hit <b>Start</b>, then click choices to branch the story.</p>

      <label style={{display: "block", fontSize: 14, marginBottom: 6}}>Story vibe / setting</label>
      <textarea
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
        rows={3}
        style={{width: "100%", padding: 12, borderRadius: 8, border: "1px solid #ddd"}}
      />

      <div style={{display: "flex", gap: 12, marginTop: 12, marginBottom: 16}}>
        <button onClick={startGame} disabled={loading} style={btn()}>Start</button>
        <button onClick={() => { setHistory([]); setChoices([]); }} disabled={loading} style={btn("ghost")}>Reset</button>
      </div>

      <div ref={scrollerRef} style={{border: "1px solid #eee", borderRadius: 8, padding: 16, minHeight: 280, maxHeight: 420, overflow: "auto", background: "#fafafa"}}>
        {history.length === 0 ? <p style={{opacity: 0.6}}>No story yet. Click <b>Start</b> to begin.</p> : null}
        {history.map((t, i) => (
          <div key={i} style={{marginBottom: 16, whiteSpace: "pre-wrap"}}>{t.content}</div>
        ))}
      </div>

      <div style={{display: "flex", flexDirection: "column", gap: 8, marginTop: 16}}>
        {choices.map((c) => (
          <button key={c.id} onClick={() => nextTurn(c.id)} disabled={loading} style={btn()}>
            {c.text}
          </button>
        ))}
      </div>

      {loading ? <p style={{marginTop: 12, opacity: 0.7}}>Thinking…</p> : null}

      <footer style={{marginTop: 24, fontSize: 12, opacity: 0.7}}>
        Built for a quick Vercel demo. No data is stored.
      </footer>
    </div>
  );
}

function btn(variant?: "ghost") {
  if (variant === "ghost") {
    return { padding: "10px 14px", borderRadius: 8, border: "1px solid #ddd", background: "white", cursor: "pointer" } as const;
  }
  return { padding: "12px 16px", borderRadius: 8, border: "1px solid #111", background: "black", color: "white", cursor: "pointer" } as const;
}
