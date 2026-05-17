"use client";

import { useEffect, useRef, useState } from "react";

type NotifyPayload = {
  userId: string;
  userName: string;
  condition: string | null;
  headline: string;
  evidence: string;
  suggestedAction: string;
};

type ButtonState = "idle" | "dispatching" | "sent" | "error";

export default function NotifyCaretakerButton({ payload }: { payload: NotifyPayload }) {
  const [state, setState] = useState<ButtonState>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  async function handleClick() {
    if (state === "dispatching") return;
    setState("dispatching");
    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState("sent");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setState("idle"), 3000);
    } catch {
      setState("error");
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setState("idle"), 3000);
    }
  }

  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-150 disabled:cursor-not-allowed";

  if (state === "sent") {
    return (
      <button type="button" disabled className={`${base} bg-[#00c896]/15 text-[#5fe6bf] ring-1 ring-[#00c896]/40`}>
        <span aria-hidden>✓</span> Sent to caretaker
      </button>
    );
  }
  if (state === "error") {
    return (
      <button type="button" onClick={handleClick} className={`${base} bg-red-500/15 text-red-300 ring-1 ring-red-400/40 hover:bg-red-500/20`}>
        Failed — retry
      </button>
    );
  }
  if (state === "dispatching") {
    return (
      <button type="button" disabled className={`${base} bg-white/10 text-white/70 ring-1 ring-[#ffffff20]`}>
        Dispatching…
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={handleClick}
      className={`${base} bg-white/[0.04] text-white ring-1 ring-[#ffffff20] hover:bg-white/[0.08] hover:ring-[#00c896]/40`}
    >
      Notify Caretaker
    </button>
  );
}
