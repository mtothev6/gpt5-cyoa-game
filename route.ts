import { NextResponse } from "next/server";

export const runtime = "edge";

type Choice = { id: string; text: string };

export async function POST(req: Request) {
  try {
    const { theme, history, choiceId } = await req.json();

    const sys = `You are a Choose-Your-Own-Adventure engine.
- Write vivid but concise scenes (120-220 words).
- End each scene with exactly 2-3 numbered choices, each 3-10 words.
- Return strict JSON: {"scene": "...", "choices":[{"id":"A","text":"..."}, ...]}
- Keep continuity from prior history. If no history, open strong.
- PG-13 only; no explicit content.
- If the user provides a "theme", follow it for setting/tone.
- Avoid repeating earlier scenes verbatim.`;

    const user = JSON.stringify({
      theme,
      choiceId,
      history
    });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing OPENAI_API_KEY" }, { status: 500 });
    }

    // Call OpenAI Chat Completions with JSON-style response
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: sys },
          { role: "user", content: user }
        ],
        temperature: 0.9
      })
    });

    if (!resp.ok) {
      const err = await resp.text();
      return NextResponse.json({ error: `OpenAI error: ${err}` }, { status: resp.status });
    }

    const data = await resp.json();

    let parsed;
    try {
      parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    } catch {
      return NextResponse.json({ error: "Bad model response" }, { status: 500 });
    }

    // Basic shape guard
    const scene = String(parsed.scene || "");
    const choices: Choice[] = Array.isArray(parsed.choices) ? parsed.choices.slice(0,3).map((c: any, idx: number) => ({
      id: String(c.id || String.fromCharCode(65 + idx)),
      text: String(c.text || `Choice ${idx+1}`)
    })) : [];

    return NextResponse.json({ scene, choices });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Unknown error" }, { status: 500 });
  }
}
