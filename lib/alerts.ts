import { promises as fs } from "node:fs";
import path from "node:path";
import { getUserProfile, type UserProfile } from "@/lib/data";
import type { Insight } from "@/components/InsightCard";

export type AggregatedAlert = {
  user: UserProfile;
  insight: Insight;
};

const CACHE_DIR = path.join(process.cwd(), ".cache", "insights");

export async function loadAllAlerts(): Promise<AggregatedAlert[]> {
  let files: string[];
  try {
    files = await fs.readdir(CACHE_DIR);
  } catch {
    return [];
  }

  const alerts: AggregatedAlert[] = [];
  for (const file of files) {
    if (!file.endsWith(".json")) continue;
    const userId = file.replace(/\.json$/, "");
    const user = getUserProfile(userId);
    if (!user) continue;

    let parsed: { insights?: Insight[] };
    try {
      const raw = await fs.readFile(path.join(CACHE_DIR, file), "utf-8");
      parsed = JSON.parse(raw);
    } catch {
      continue;
    }

    if (!Array.isArray(parsed.insights)) continue;
    for (const insight of parsed.insights) {
      if (insight && insight.severity === "alert") {
        alerts.push({ user, insight });
      }
    }
  }

  alerts.sort((a, b) => a.user.id.localeCompare(b.user.id));
  return alerts;
}
