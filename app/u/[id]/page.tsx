import Link from "next/link";
import { notFound } from "next/navigation";
import {
  categorizeCondition,
  getUserProfile,
  getUserWearableWindow,
  type ConditionCategory,
  type WearableDay,
} from "@/lib/data";
import InsightsList from "@/components/InsightsList";
import VitalsChart, { type VitalsPoint } from "@/components/VitalsChart";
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

function VitalCard({
  label,
  value,
  unit,
  hint,
}: {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#ffffff10] bg-white/[0.02] p-5">
      <div className="text-[10px] uppercase tracking-[0.14em] text-white/40">
        {label}
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-3xl font-semibold tabular-nums tracking-tight">
          {value}
        </span>
        {unit && <span className="text-sm text-white/40">{unit}</span>}
      </div>
      {hint && <div className="mt-1 text-xs text-white/40">{hint}</div>}
    </div>
  );
}

function fmtNum(v: number | null | undefined, digits = 0): string {
  if (v == null) return "—";
  return digits === 0 ? String(Math.round(v)) : v.toFixed(digits);
}

function pickConditionMetric(
  category: ConditionCategory,
  latest: WearableDay | undefined,
  window: WearableDay[],
): { label: string; value: string; unit?: string; hint?: string } {
  if (!latest) {
    return { label: "Condition signal", value: "—" };
  }
  switch (category) {
    case "respiratory": {
      // OSA users have CPAP fields; asthma users have rescue_inhaler_used/aqi
      if (latest.cpap_used != null) {
        const usedNights = window.filter((d) => d.cpap_used === 1).length;
        return {
          label: "CPAP hours",
          value: fmtNum(latest.cpap_hours, 1),
          unit: "hrs",
          hint: `${usedNights}/${window.length} nights used`,
        };
      }
      const rescueDays = window.filter(
        (d) => (d.rescue_inhaler_used ?? 0) > 0,
      ).length;
      return {
        label: "Rescue inhaler",
        value: latest.rescue_inhaler_used ? "Used" : "0",
        hint: `${rescueDays}/${window.length} days in window`,
      };
    }
    case "neurological": {
      const symptomDays = window.filter((d) => d.symptom_flag).length;
      return {
        label: "Symptom days",
        value: String(symptomDays),
        unit: `/ ${window.length}`,
        hint: `Stress today: ${fmtNum(latest.stress_level, 1)}`,
      };
    }
    case "metabolic":
      return {
        label: "Weight",
        value: fmtNum(latest.weight_lbs, 1),
        unit: "lbs",
        hint: `Active cal: ${fmtNum(latest.active_calories)}`,
      };
    case "cardiac":
      return {
        label: "Stress level",
        value: fmtNum(latest.stress_level, 1),
        unit: "/10",
        hint: `Steps today: ${fmtNum(latest.steps)}`,
      };
    case "mental":
      return {
        label: "Stress level",
        value: fmtNum(latest.stress_level, 1),
        unit: "/10",
      };
    case "healthy":
    default:
      return {
        label: "Steps today",
        value: fmtNum(latest.steps),
        unit: "steps",
      };
  }
}

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = getUserProfile(id);
  if (!profile) {
    notFound();
  }

  const window30 = getUserWearableWindow(id, 30);
  const latest = window30[window30.length - 1];
  const category = categorizeCondition(profile.condition);
  const style = CATEGORY_STYLES[category];

  const chartData: VitalsPoint[] = window30.map((d) => ({
    date: d.date,
    resting_hr_bpm: d.resting_hr_bpm,
    hrv_ms: d.hrv_ms,
  }));

  const conditionMetric = pickConditionMetric(category, latest, window30);

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-[#ffffff10]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5 sm:px-8">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
          >
            <span className="transition-transform group-hover:-translate-x-0.5">
              ←
            </span>
            Back
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-xs text-white/40 sm:inline-flex">
              <span className="pulse-dot inline-block h-2 w-2 rounded-full" />
              UniqueHuman Intelligence
            </span>
            <Nav current="user" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8 sm:px-8 sm:py-12">
        {/* Hero */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {profile.name}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide ${style.chip}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
              {style.label}
            </span>
          </div>
          <div className="text-sm text-white/60">
            {profile.age} · {profile.sex} ·{" "}
            <span className="text-white/80">
              {profile.condition ?? "No active condition"}
            </span>
          </div>
          {profile.medications.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {profile.medications.map((med, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#ffffff15] bg-white/[0.03] px-2.5 py-1 text-xs text-white/70"
                >
                  {med}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Vitals row */}
        <section className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <VitalCard
            label="Resting HR"
            value={fmtNum(latest?.resting_hr_bpm)}
            unit="bpm"
            hint={latest ? `as of ${latest.date}` : undefined}
          />
          <VitalCard
            label="HRV"
            value={fmtNum(latest?.hrv_ms)}
            unit="ms"
          />
          <VitalCard
            label="Sleep efficiency"
            value={fmtNum(latest?.sleep_efficiency_pct)}
            unit="%"
            hint={
              latest?.sleep_hours != null
                ? `${latest.sleep_hours.toFixed(1)}h asleep`
                : undefined
            }
          />
          <VitalCard {...conditionMetric} />
        </section>

        {/* Chart */}
        <section className="mt-8 rounded-2xl border border-[#ffffff10] bg-white/[0.02] p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight">
              Resting HR & HRV — last 30 days
            </h2>
            <span className="text-[11px] text-white/40">
              {window30[0]?.date} → {latest?.date}
            </span>
          </div>
          <VitalsChart data={chartData} />
        </section>

        {/* Insights */}
        <section className="mt-10">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Proactive insights
              </h2>
              <p className="mt-1 text-sm text-white/50">
                Signals worth surfacing — before you ask.
              </p>
            </div>
          </div>
          <InsightsList userId={profile.id} />
        </section>
      </main>

      <footer className="border-t border-[#ffffff10] py-6 text-center text-xs text-white/30">
        Informational only — not medical advice.
      </footer>
    </div>
  );
}
