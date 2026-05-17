import { promises as fs } from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { getUserContext } from "@/lib/data";

const SYSTEM_PROMPT = `You are a proactive health intelligence assistant analyzing a single patient's recent data.

You receive:
- A user profile (age, sex, chronic condition, current medications, known personal triggers)
- A summary of the last 14 days of wearable device data (sleep, HRV, resting HR, steps, SpO2, stress, weight, condition-specific signals such as CPAP usage, rescue-inhaler events, and AQI)
- Past medical records (visits, vitals, assessments, plans)
- Past lab results

Your job: identify proactive insights — patterns, risks, or early-warning signals worth surfacing before the user asks. Insights must be grounded in the data provided and informed by the user's specific condition and triggers. Tie observations from the wearable window to context from medical records or labs whenever possible.

Return exactly 3 insights, no more, no less. The "insights" array MUST contain exactly 3 items.

Severity guidance:
- "info"  — useful observation, no action required, reinforces positive behavior or surfaces a benign pattern
- "watch" — early signal worth monitoring; trends approaching a threshold, mild deviations, recurring triggers
- "alert" — a clear actionable concern that should prompt the user to engage with their care plan or clinician

Each insight MUST cite specific numbers, dates, or events from the data in its "evidence" field. The "suggested_action" must be concrete and consistent with the user's existing care plan and known triggers — never prescribe medication, never replace clinical judgment.`;

const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    insights: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        properties: {
          headline: { type: "string" },
          severity: { type: "string", enum: ["info", "watch", "alert"] },
          evidence: { type: "string" },
          suggested_action: { type: "string" },
        },
        required: ["headline", "severity", "evidence", "suggested_action"],
        additionalProperties: false,
      },
    },
  },
  required: ["insights"],
  additionalProperties: false,
} as const;

const CACHE_DIR = path.join(process.cwd(), ".cache", "insights");
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

async function readCache(userId: string): Promise<unknown | null> {
  const file = path.join(CACHE_DIR, `${userId}.json`);
  try {
    const stat = await fs.stat(file);
    if (Date.now() - stat.mtimeMs > CACHE_TTL_MS) return null;
    const raw = await fs.readFile(file, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeCache(userId: string, payload: unknown): Promise<void> {
  await fs.mkdir(CACHE_DIR, { recursive: true });
  await fs.writeFile(
    path.join(CACHE_DIR, `${userId}.json`),
    JSON.stringify(payload, null, 2),
    "utf-8",
  );
}

async function generateInsights(userId: string): Promise<unknown> {
  const context = getUserContext(userId);
  const client = new Anthropic();

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    output_config: {
      effort: "low",
      format: {
        type: "json_schema",
        schema: OUTPUT_SCHEMA,
      },
    },
    messages: [
      {
        role: "user",
        content: `Here is the patient context as JSON. Return exactly 3 proactive insights — no more, no less.\n\n${JSON.stringify(context, null, 2)}`,
      },
    ],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error(`Model returned no text content (stop_reason: ${response.stop_reason})`);
  }
  return JSON.parse(textBlock.text);
}

export async function GET(
  request: Request,
  ctx: { params: Promise<{ userId: string }> },
) {
  const { userId } = await ctx.params;
  const url = new URL(request.url);
  const refresh = url.searchParams.get("refresh") === "true";

  if (!refresh) {
    const cached = await readCache(userId);
    if (cached) {
      return Response.json(cached, {
        headers: { "x-cache": "hit" },
      });
    }
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not configured" },
      { status: 500 },
    );
  }

  try {
    getUserContext(userId);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 404 });
  }

  try {
    const payload = await generateInsights(userId);
    await writeCache(userId, payload);
    return Response.json(payload, {
      headers: { "x-cache": refresh ? "refresh" : "miss" },
    });
  } catch (err) {
    if (err instanceof Anthropic.APIError) {
      return Response.json(
        { error: err.message, status: err.status },
        { status: err.status ?? 500 },
      );
    }
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
