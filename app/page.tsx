import Link from "next/link";
import {
  categorizeCondition,
  getAllUsersWithLatest,
  type ConditionCategory,
} from "@/lib/data";
import { loadAllAlerts } from "@/lib/alerts";
import Nav from "@/components/Nav";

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

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.14em] text-white/40">
        {label}
      </div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className="text-lg font-semibold tabular-nums">{value}</span>
        {unit && <span className="text-xs text-white/40">{unit}</span>}
      </div>
    </div>
  );
}

export default async function Home() {
  const users = getAllUsersWithLatest();
  const alerts = await loadAllAlerts();
  const alertCount = alerts.length;

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-[#ffffff10]">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="pulse-dot inline-block h-2.5 w-2.5 rounded-full" />
            <h1 className="text-base font-semibold tracking-tight sm:text-lg">
              UniqueHuman Intelligence
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/alerts"
              className="inline-flex items-center gap-1.5 text-xs text-white/60 transition-colors hover:text-white"
            >
              <span className="relative inline-flex h-2 w-2">
                <span className={`absolute inline-flex h-full w-full rounded-full bg-red-500 ${alertCount > 0 ? "animate-ping opacity-50" : "opacity-0"}`} />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${alertCount > 0 ? "bg-red-500" : "bg-white/20"}`} />
              </span>
              {alertCount} active {alertCount === 1 ? "alert" : "alerts"}
            </Link>
            <span className="hidden text-xs text-white/40 sm:inline">
              {users.length} monitored
            </span>
            <Nav current="home" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-8 sm:py-14">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Before you ask, we&apos;re watching.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/60">
            A smoke alarm for your health. Proactive signals from wearables, labs,
            and clinical history — surfaced when they matter.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {users.map(({ profile, latest }) => {
            const category = categorizeCondition(profile.condition);
            const style = CATEGORY_STYLES[category];
            const rhr = latest?.resting_hr_bpm;
            const sleep = latest?.sleep_hours;
            const hrv = latest?.hrv_ms;

            return (
              <Link
                key={profile.id}
                href={`/u/${profile.id}`}
                className="group flex flex-col rounded-2xl border border-[#ffffff10] bg-white/[0.02] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ffffff20] hover:bg-white/[0.04] hover:shadow-[0_12px_40px_-12px_rgba(0,200,150,0.25)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-base font-semibold tracking-tight">
                      {profile.name}
                    </div>
                    <div className="mt-0.5 text-xs text-white/40">
                      {profile.age} · {profile.sex}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium uppercase tracking-wide ${style.chip}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                    {style.label}
                  </span>
                </div>

                <div className="mt-3 text-sm text-white/70">
                  {profile.condition ?? "No active condition"}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#ffffff10] pt-4">
                  <Stat
                    label="Resting HR"
                    value={rhr != null ? String(rhr) : "—"}
                    unit="bpm"
                  />
                  <Stat
                    label="Sleep"
                    value={sleep != null ? sleep.toFixed(1) : "—"}
                    unit="hrs"
                  />
                  <Stat
                    label="HRV"
                    value={hrv != null ? String(hrv) : "—"}
                    unit="ms"
                  />
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-[11px] text-white/40">
                    Latest: {latest?.date ?? "no data"}
                  </span>
                  <span className="text-sm font-medium text-[#00c896] transition-transform duration-200 group-hover:translate-x-0.5">
                    View Insights →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-[#ffffff10] py-6 text-center text-xs text-white/30">
        Informational only — not medical advice.
      </footer>
    </div>
  );
}
