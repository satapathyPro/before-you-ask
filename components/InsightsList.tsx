"use client";

import { useEffect, useState } from "react";
import InsightCard, { type Insight } from "./InsightCard";

type ApiResponse =
  | { insights: Insight[] }
  | { error: string };

function SkeletonCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#ffffff10] bg-white/[0.02] p-5">
      <span aria-hidden className="absolute left-0 top-0 h-full w-1 bg-white/10" />
      <div className="flex items-center justify-between">
        <div className="skeleton h-3 w-24 rounded" />
        <div className="skeleton h-4 w-14 rounded-full" />
      </div>
      <div className="skeleton mt-3 h-5 w-3/4 rounded" />
      <div className="mt-4 space-y-2">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-5/6 rounded" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="skeleton h-3 w-20 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-2/3 rounded" />
      </div>
    </div>
  );
}

export default function InsightsList({ userId }: { userId: string }) {
  const [insights, setInsights] = useState<Insight[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/insights/${userId}`)
      .then(async (res) => {
        const body = (await res.json()) as ApiResponse;
        if (cancelled) return;
        if (!res.ok || "error" in body) {
          setError("error" in body ? body.error : `HTTP ${res.status}`);
          return;
        }
        setInsights(body.insights);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load insights");
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-5 text-sm text-red-200">
        <div className="font-semibold">Could not load insights</div>
        <div className="mt-1 text-red-200/80">{error}</div>
      </div>
    );
  }

  if (insights === null) {
    return (
      <div className="space-y-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (insights.length === 0) {
    return (
      <div className="rounded-2xl border border-[#ffffff10] bg-white/[0.02] p-5 text-sm text-white/60">
        No insights returned.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {insights.map((insight, idx) => (
        <InsightCard key={idx} insight={insight} />
      ))}
    </div>
  );
}
