import Link from "next/link";
import {
  categorizeCondition,
  type ConditionCategory,
} from "@/lib/data";
import { loadAllAlerts } from "@/lib/alerts";
import NotifyCaretakerButton from "@/components/NotifyCaretakerButton";
import Nav from "@/components/Nav";

const PAGE_SIZE = 5;

const CATEGORY_STYLES: Record<
  ConditionCategory,
  { label: string; chip: string; dot: string }
> = {
  neurological: {
    label: "Neurological",
    chip: "bg-purple-500/15 text-purple-300 ring-1 ring-purple-400/30",
    dot: "bg-purple-400",
  },
  metabolic: {
    label: "Metabolic",
    chip: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30",
    dot: "bg-amber-400",
  },
  cardiac: {
    label: "Cardiac",
    chip: "bg-red-500/15 text-red-300 ring-1 ring-red-400/30",
    dot: "bg-red-400",
  },
  respiratory: {
    label: "Respiratory",
    chip: "bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30",
    dot: "bg-blue-400",
  },
  mental: {
    label: "Mental health",
    chip: "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/30",
    dot: "bg-indigo-400",
  },
  healthy: {
    label: "Baseline",
    chip: "bg-[#00c896]/15 text-[#5fe6bf] ring-1 ring-[#00c896]/30",
    dot: "bg-[#00c896]",
  },
};

function parsePage(raw: string | undefined): number {
  if (!raw) return 1;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return n;
}

export default async function AlertsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const alerts = await loadAllAlerts();
  const totalAlerts = alerts.length;
  const totalPages = Math.max(1, Math.ceil(totalAlerts / PAGE_SIZE));
  const currentPage = parsePage(pageParam);

  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageAlerts = alerts.slice(startIdx, startIdx + PAGE_SIZE);
  const hasAlerts = pageAlerts.length > 0;

  const prevPage = currentPage > 1 ? currentPage - 1 : null;
  const nextPage = currentPage < totalPages && hasAlerts ? currentPage + 1 : null;

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-[#ffffff10]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5 sm:px-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span className="relative inline-flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-50" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
              </span>
              <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                Active alerts across all patients
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-white/40">
              {totalAlerts} {totalAlerts === 1 ? "alert" : "alerts"} total
            </span>
            <Nav current="alerts" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8 sm:px-8 sm:py-12">
        {!hasAlerts ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#ffffff10] bg-white/[0.02] px-6 py-20 text-center">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#00c896]/15 ring-1 ring-[#00c896]/30">
              <span aria-hidden className="text-lg text-[#5fe6bf]">✓</span>
            </div>
            <h2 className="mt-4 text-base font-semibold tracking-tight">
              {totalAlerts === 0 ? "No active alerts" : "No alerts on this page"}
            </h2>
            <p className="mt-1 max-w-md text-sm text-white/50">
              {totalAlerts === 0
                ? "Every monitored patient is currently within normal parameters. We'll surface signals here the moment they appear."
                : "There's nothing to display here. Try a different page."}
            </p>
            {totalAlerts > 0 && (
              <Link
                href="/alerts?page=1"
                className="mt-4 text-sm text-[#00c896] hover:underline"
              >
                Back to page 1
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {pageAlerts.map(({ user, insight }, idx) => {
              const category = categorizeCondition(user.condition);
              const style = CATEGORY_STYLES[category];
              return (
                <article
                  key={`${user.id}-${startIdx + idx}`}
                  className="relative overflow-hidden rounded-2xl border border-[#ffffff10] bg-white/[0.02] p-5 transition-colors hover:bg-white/[0.04]"
                >
                  <span
                    aria-hidden
                    className="absolute left-0 top-0 h-full w-1 bg-red-400"
                  />

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/u/${user.id}`}
                        className="text-base font-semibold tracking-tight text-white hover:text-[#00c896]"
                      >
                        {user.name}
                      </Link>
                      <span className="text-xs text-white/40">
                        · {user.age} · {user.sex}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${style.chip}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                        {style.label}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-red-300 ring-1 ring-red-400/30">
                        Alert
                      </span>
                    </div>
                    <NotifyCaretakerButton
                      payload={{
                        userId: user.id,
                        userName: user.name,
                        condition: user.condition,
                        headline: insight.headline,
                        evidence: insight.evidence,
                        suggestedAction: insight.suggested_action,
                      }}
                    />
                  </div>

                  <div className="mt-1 text-xs text-white/40">
                    {user.condition ?? "No active condition"}
                  </div>

                  <h2 className="mt-3 text-base font-semibold leading-snug tracking-tight text-white">
                    {insight.headline}
                  </h2>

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
            })}
          </div>
        )}

        {totalAlerts > 0 && (
          <div className="mt-6 flex items-center justify-between border-t border-[#ffffff10] pt-4">
            <span className="text-xs text-white/40">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              {prevPage ? (
                <Link
                  href={`/alerts?page=${prevPage}`}
                  className="rounded-full border border-[#ffffff20] bg-white/[0.04] px-3 py-1 text-xs text-white transition-colors hover:bg-white/[0.08]"
                >
                  ← Prev
                </Link>
              ) : (
                <span className="rounded-full border border-[#ffffff10] px-3 py-1 text-xs text-white/30">
                  ← Prev
                </span>
              )}
              {nextPage ? (
                <Link
                  href={`/alerts?page=${nextPage}`}
                  className="rounded-full border border-[#ffffff20] bg-white/[0.04] px-3 py-1 text-xs text-white transition-colors hover:bg-white/[0.08]"
                >
                  Next →
                </Link>
              ) : (
                <span className="rounded-full border border-[#ffffff10] px-3 py-1 text-xs text-white/30">
                  Next →
                </span>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#ffffff10] py-6 text-center text-xs text-white/30">
        Informational only — not medical advice.
      </footer>
    </div>
  );
}
