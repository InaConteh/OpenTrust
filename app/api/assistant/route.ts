import { NextResponse } from "next/server";

const OLLAMA =
  process.env.OLLAMA_HOST?.replace(/\/$/, "") ?? "http://127.0.0.1:11434";
const MODEL = process.env.OLLAMA_MODEL ?? "mistral";

export const runtime = "nodejs";

type Body = {
  message: string;
  history?: { role: "user" | "assistant"; content: string }[];
};

/**
 * Local LLM proxy (Ollama / Mistral) for Krio-first assistance — keep on-prem for privacy.
 */
export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  const msg = (body.message ?? "").trim();
  if (!msg) {
    return NextResponse.json({ error: "empty" }, { status: 400 });
  }

  const system =
    "You are OpenTrust’s assistant. Prefer short answers. The user may write in Krio or English. " +
    "If uncertain, give one clarifying question. Do not give legal or financial advice; suggest talking to a human for account-specific issues.";

  const messages = [
    { role: "system" as const, content: system },
    ...(body.history ?? []).slice(-8),
    { role: "user" as const, content: msg },
  ];

  try {
    const r = await fetch(`${OLLAMA}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, messages, stream: false }),
    });
    if (!r.ok) {
      const t = await r.text();
      return NextResponse.json(
        { error: "ollama_error", detail: t },
        { status: 502 }
      );
    }
    const data = (await r.json()) as {
      message?: { content?: string };
    };
    const text = data.message?.content?.trim() ?? "";
    return NextResponse.json({ reply: text || "(empty model response)" });
  } catch (e) {
    return NextResponse.json(
      {
        error: "ollama_unreachable",
        hint: "Start Ollama locally or set OLLAMA_HOST.",
        detail: e instanceof Error ? e.message : String(e),
      },
      { status: 503 }
    );
  }
}
