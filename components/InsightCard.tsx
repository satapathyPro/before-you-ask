export type Severity = "info" | "watch" | "alert";

export type Insight = {
  headline: string;
  severity: Severity;
  evidence: string;
  suggested_action: string;
};

const SEVERITY_STYLES: Record<
  Severity,
  { badge: string; rail: string; label: string; ring: string }
> = {
  info: {
    badge: "bg-[#00c896]/15 text-[#5fe6bf] ring-1 ring-[#00c896]/30",
    rail: "bg-[#00c896]",
    label: "Info",
    ring: "ring-[#00c896]/20",
  },
  watch: {
    badge: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30",
    rail: "bg-amber-400",
    label: "Watch",
    ring: "ring-amber-400/20",
  },
  alert: {
    badge: "bg-red-500/15 text-red-300 ring-1 ring-red-400/30",
    rail: "bg-red-400",
    label: "Alert",
    ring: "ring-red-400/20",
  },
};

function formatTimestamp(d: Date): string {
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function InsightCard({
  insight,
  timestamp,
}: {
  insight: Insight;
  timestamp?: Date;
}) {
  const style = SEVERITY_STYLES[insight.severity] ?? SEVERITY_STYLES.info;
  const ts = timestamp ?? new Date();

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border border-[#ffffff10] bg-white/[0.02] p-5 transition-colors hover:bg-white/[0.04]`}
    >
      <span
        aria-hidden
        className={`absolute left-0 top-0 h-full w-1 ${style.rail}`}
      />

      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-white/40">
          {formatTimestamp(ts)}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${style.badge}`}
        >
          {style.label}
        </span>
      </div>

      <h3 className="mt-2 text-base font-semibold leading-snug tracking-tight text-white">
        {insight.headline}
      </h3>

      <div className="mt-3 space-y-2 text-sm leading-relaxed text-white/70">
        <div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-white/40">
            Evidence
          </div>
          <p className="mt-1">{insight.evidence}</p>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-white/40">
            Suggested action
          </div>
          <p className="mt-1 text-white/80">{insight.suggested_action}</p>
        </div>
      </div>
    </article>
  );
}
