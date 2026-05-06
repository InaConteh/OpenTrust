"use client";

import { useCallback, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

export function KrioAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<Msg[]>([]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || busy) {
      return;
    }
    setBusy(true);
    setInput("");
    const prior = history;
    setHistory((h) => [...h, { role: "user", content: text }]);
    try {
      const r = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: prior.slice(-8) }),
      });
      const j = (await r.json()) as { reply?: string; error?: string; hint?: string };
      if (!r.ok) {
        setHistory((h) => [
          ...h,
          {
            role: "assistant",
            content: j.hint
              ? `${j.error ?? "error"} — ${j.hint}`
              : j.error ?? "error",
          },
        ]);
      } else {
        setHistory((h) => [
          ...h,
          { role: "assistant", content: j.reply ?? "" },
        ]);
      }
    } finally {
      setBusy(false);
    }
  }, [busy, history, input]);

  return (
    <>
      <button
        type="button"
        aria-label="Open assistant"
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand-navy text-brand-gold shadow-lg ring-2 ring-brand-gold/40"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="font-display text-lg font-bold">OT</span>
      </button>

      {open ? (
        <div className="fixed bottom-24 right-5 z-50 w-[min(100vw-2.5rem,22rem)] rounded-2xl border border-black/10 bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-display text-sm font-semibold text-brand-navy">
              Krio / English assistant
            </p>
            <button
              type="button"
              className="text-xs text-black/50"
              onClick={() => setHistory([])}
            >
              Clear
            </button>
          </div>
          <div className="max-h-56 space-y-2 overflow-y-auto text-sm">
            {history.length === 0 ? (
              <p className="text-black/60">
                Ask about marketplace, credit limit, or checkout in Krio or English.
              </p>
            ) : (
              history.map((m, i) => (
                <div
                  key={i}
                  className={
                    m.role === "user"
                      ? "ml-6 rounded-xl bg-brand-emerald/10 px-3 py-2 text-[#0b1220]"
                      : "mr-6 rounded-xl bg-black/[0.04] px-3 py-2 text-[#0b1220]"
                  }
                >
                  {m.content}
                </div>
              ))
            )}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  void send();
                }
              }}
              className="flex-1 rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-emerald"
              placeholder="Type or tap mic (browser)…"
            />
            <button
              type="button"
              disabled={busy}
              className="btn-cta rounded-xl px-3 py-2 text-sm disabled:opacity-50"
              onClick={() => void send()}
            >
              Send
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
