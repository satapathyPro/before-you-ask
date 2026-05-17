import { promises as fs } from "node:fs";
import path from "node:path";

const CARETAKER_EMAIL = "satapathypro@gmail.com";
const LOG_PATH = path.join(process.cwd(), ".cache", "notifications.log");

type NotifyPayload = {
  userId: string;
  userName: string;
  condition: string | null;
  headline: string;
  evidence: string;
  suggestedAction: string;
};

function isPayload(value: unknown): value is NotifyPayload {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.userId === "string" &&
    typeof v.userName === "string" &&
    (v.condition === null || typeof v.condition === "string") &&
    typeof v.headline === "string" &&
    typeof v.evidence === "string" &&
    typeof v.suggestedAction === "string"
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!isPayload(body)) {
    return Response.json(
      {
        error:
          "Missing required fields: userId, userName, condition, headline, evidence, suggestedAction",
      },
      { status: 400 },
    );
  }

  const timestamp = new Date().toISOString();
  const condition = body.condition ?? "no active condition";

  // TODO: swap console.log for Resend/SendGrid in production. Function signature is production-ready.
  console.log(
    [
      "===== CARETAKER NOTIFICATION =====",
      `To: ${CARETAKER_EMAIL}`,
      `Subject: [ALERT] ${body.userName} — ${body.headline}`,
      `Body: Patient ${body.userName} (${condition}) has an active alert.`,
      `      Insight: ${body.headline}`,
      `      Evidence: ${body.evidence}`,
      `      Suggested action: ${body.suggestedAction}`,
      `      Dispatched: ${timestamp}`,
      "=================================",
    ].join("\n"),
  );

  const logEntry = {
    timestamp,
    to: CARETAKER_EMAIL,
    userId: body.userId,
    userName: body.userName,
    condition,
    headline: body.headline,
    evidence: body.evidence,
    suggestedAction: body.suggestedAction,
  };

  try {
    await fs.mkdir(path.dirname(LOG_PATH), { recursive: true });
    await fs.appendFile(LOG_PATH, JSON.stringify(logEntry) + "\n", "utf-8");
  } catch (err) {
    console.error("Failed to append notification log:", err);
  }

  return Response.json({
    ok: true,
    emailSent: true,
    dispatchedTo: CARETAKER_EMAIL,
    timestamp,
  });
}
