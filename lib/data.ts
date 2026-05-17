import fs from "node:fs";
import path from "node:path";

export type UserProfile = {
  id: string;
  name: string;
  age: number;
  sex: string;
  condition: string | null;
  medications: string[];
  known_triggers: string[];
};

export type WearableDay = {
  user_id: string;
  date: string;
  steps: number | null;
  resting_hr_bpm: number | null;
  max_hr_bpm: number | null;
  hrv_ms: number | null;
  spo2_pct: number | null;
  sleep_hours: number | null;
  sleep_efficiency_pct: number | null;
  deep_sleep_hours: number | null;
  rem_sleep_hours: number | null;
  awakenings: number | null;
  active_calories: number | null;
  exercise_minutes: number | null;
  stress_level: number | null;
  weight_lbs: number | null;
  wrist_temp_f: number | null;
  cpap_used: number | null;
  cpap_hours: number | null;
  rescue_inhaler_used: number | null;
  aqi: number | null;
  symptom_flag: string | null;
};

export type WearableSummary = {
  window_start: string;
  window_end: string;
  days_observed: number;
  averages: Record<string, number | null>;
  ranges: Record<string, { min: number; max: number } | null>;
  symptom_days: { date: string; flag: string }[];
  daily: WearableDay[];
};

export type MedicalRecord = Record<string, unknown> & { user_id: string };

export type LabResultSet = {
  user_id: string;
  results: Array<Record<string, unknown>>;
};

export type UserContext = {
  profile: UserProfile;
  wearable_summary: WearableSummary;
  medical_records: MedicalRecord[];
  lab_results: LabResultSet["results"];
};

const DATA_DIR = path.join(process.cwd(), "data");

function readJSON<T>(filename: string): T {
  const raw = fs.readFileSync(path.join(DATA_DIR, filename), "utf-8");
  return JSON.parse(raw) as T;
}

function parseNumberOrNull(value: string): number | null {
  if (value === "" || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseWearableCSV(): WearableDay[] {
  const raw = fs.readFileSync(path.join(DATA_DIR, "wearable_data.csv"), "utf-8");
  const lines = raw.replace(/\r\n?/g, "\n").trim().split("\n");
  const headers = lines[0].split(",");
  const rows: WearableDay[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split(",");
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => (record[h] = cells[idx] ?? ""));
    rows.push({
      user_id: record.user_id,
      date: record.date,
      steps: parseNumberOrNull(record.steps),
      resting_hr_bpm: parseNumberOrNull(record.resting_hr_bpm),
      max_hr_bpm: parseNumberOrNull(record.max_hr_bpm),
      hrv_ms: parseNumberOrNull(record.hrv_ms),
      spo2_pct: parseNumberOrNull(record.spo2_pct),
      sleep_hours: parseNumberOrNull(record.sleep_hours),
      sleep_efficiency_pct: parseNumberOrNull(record.sleep_efficiency_pct),
      deep_sleep_hours: parseNumberOrNull(record.deep_sleep_hours),
      rem_sleep_hours: parseNumberOrNull(record.rem_sleep_hours),
      awakenings: parseNumberOrNull(record.awakenings),
      active_calories: parseNumberOrNull(record.active_calories),
      exercise_minutes: parseNumberOrNull(record.exercise_minutes),
      stress_level: parseNumberOrNull(record.stress_level),
      weight_lbs: parseNumberOrNull(record.weight_lbs),
      wrist_temp_f: parseNumberOrNull(record.wrist_temp_f),
      cpap_used: parseNumberOrNull(record.cpap_used),
      cpap_hours: parseNumberOrNull(record.cpap_hours),
      rescue_inhaler_used: parseNumberOrNull(record.rescue_inhaler_used),
      aqi: parseNumberOrNull(record.aqi),
      symptom_flag: record.symptom_flag?.trim() ? record.symptom_flag.trim() : null,
    });
  }
  return rows;
}

const NUMERIC_FIELDS: (keyof WearableDay)[] = [
  "steps",
  "resting_hr_bpm",
  "max_hr_bpm",
  "hrv_ms",
  "spo2_pct",
  "sleep_hours",
  "sleep_efficiency_pct",
  "deep_sleep_hours",
  "rem_sleep_hours",
  "awakenings",
  "active_calories",
  "exercise_minutes",
  "stress_level",
  "weight_lbs",
  "wrist_temp_f",
  "cpap_hours",
  "aqi",
];

function summarizeWearable(days: WearableDay[]): WearableSummary {
  const averages: Record<string, number | null> = {};
  const ranges: Record<string, { min: number; max: number } | null> = {};

  for (const field of NUMERIC_FIELDS) {
    const values = days
      .map((d) => d[field])
      .filter((v): v is number => typeof v === "number");
    if (values.length === 0) {
      averages[field] = null;
      ranges[field] = null;
      continue;
    }
    const sum = values.reduce((a, b) => a + b, 0);
    averages[field] = Number((sum / values.length).toFixed(2));
    ranges[field] = { min: Math.min(...values), max: Math.max(...values) };
  }

  const symptom_days = days
    .filter((d) => d.symptom_flag)
    .map((d) => ({ date: d.date, flag: d.symptom_flag as string }));

  return {
    window_start: days[0]?.date ?? "",
    window_end: days[days.length - 1]?.date ?? "",
    days_observed: days.length,
    averages,
    ranges,
    symptom_days,
    daily: days,
  };
}

export function getAllUsersWithLatest(): Array<{
  profile: UserProfile;
  latest: WearableDay | null;
}> {
  const profiles = readJSON<{ users: UserProfile[] }>("user_profiles.json");
  const allWearable = parseWearableCSV();
  return profiles.users.map((profile) => {
    const userDays = allWearable
      .filter((d) => d.user_id === profile.id)
      .sort((a, b) => a.date.localeCompare(b.date));
    const latest = userDays.length > 0 ? userDays[userDays.length - 1] : null;
    return { profile, latest };
  });
}

export function getUserWearableWindow(userId: string, days: number): WearableDay[] {
  const allWearable = parseWearableCSV()
    .filter((d) => d.user_id === userId)
    .sort((a, b) => a.date.localeCompare(b.date));
  return allWearable.slice(-days);
}

export function getUserProfile(userId: string): UserProfile | null {
  const profiles = readJSON<{ users: UserProfile[] }>("user_profiles.json");
  return profiles.users.find((u) => u.id === userId) ?? null;
}

export type ConditionCategory =
  | "neurological"
  | "metabolic"
  | "cardiac"
  | "respiratory"
  | "mental"
  | "healthy";

export function categorizeCondition(condition: string | null): ConditionCategory {
  if (!condition) return "healthy";
  const c = condition.toLowerCase();
  if (c.includes("migraine") || c.includes("encephalomyelitis") || c.includes("me/cfs")) {
    return "neurological";
  }
  if (c.includes("diabetes")) return "metabolic";
  if (c.includes("hypertension")) return "cardiac";
  if (c.includes("sleep apnea") || c.includes("asthma")) return "respiratory";
  if (c.includes("anxiety") || c.includes("depress")) return "mental";
  return "healthy";
}

export function getUserContext(userId: string): UserContext {
  const profiles = readJSON<{ users: UserProfile[] }>("user_profiles.json");
  const profile = profiles.users.find((u) => u.id === userId);
  if (!profile) {
    throw new Error(`User not found: ${userId}`);
  }

  const allWearable = parseWearableCSV().filter((d) => d.user_id === userId);
  allWearable.sort((a, b) => a.date.localeCompare(b.date));
  const last14 = allWearable.slice(-14);
  const wearable_summary = summarizeWearable(last14);

  const records = readJSON<{ medical_records: MedicalRecord[] }>("medical_records.json");
  const medical_records = records.medical_records.filter((r) => r.user_id === userId);

  const labs = readJSON<{ lab_results: LabResultSet[] }>("lab_results.json");
  const lab_results = labs.lab_results.find((l) => l.user_id === userId)?.results ?? [];

  return { profile, wearable_summary, medical_records, lab_results };
}
