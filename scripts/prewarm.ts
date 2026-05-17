const BASE_URL = process.env.PREWARM_BASE_URL ?? "http://localhost:3000";
const USER_IDS = Array.from({ length: 10 }, (_, i) => `user_${String(i + 1).padStart(3, "0")}`);

async function prewarmOne(userId: string): Promise<void> {
  const url = `${BASE_URL}/api/insights/${userId}?refresh=true`;
  const started = Date.now();
  process.stdout.write(`→ ${userId} ... `);

  try {
    const res = await fetch(url);
    const elapsed = ((Date.now() - started) / 1000).toFixed(1);

    if (!res.ok) {
      const body = await res.text();
      console.log(`FAIL (HTTP ${res.status}, ${elapsed}s) — ${body.slice(0, 200)}`);
      return;
    }

    const data = (await res.json()) as { insights?: unknown[] };
    const count = Array.isArray(data.insights) ? data.insights.length : 0;
    console.log(`OK (${count} insights, ${elapsed}s)`);
  } catch (err) {
    const elapsed = ((Date.now() - started) / 1000).toFixed(1);
    const message = err instanceof Error ? err.message : String(err);
    console.log(`ERROR (${elapsed}s) — ${message}`);
  }
}

async function main(): Promise<void> {
  console.log(`Pre-warming insights cache against ${BASE_URL}`);
  console.log(`${USER_IDS.length} users to process\n`);

  const overallStart = Date.now();
  for (const userId of USER_IDS) {
    await prewarmOne(userId);
  }

  const total = ((Date.now() - overallStart) / 1000).toFixed(1);
  console.log(`\nDone in ${total}s`);
}

main().catch((err) => {
  console.error("Prewarm failed:", err);
  process.exit(1);
});
