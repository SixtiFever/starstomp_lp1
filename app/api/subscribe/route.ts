import { NextResponse } from "next/server";

const SENDPULSE_URL = process.env.SENDPULSE_API_URL ?? "https://api.sendpulse.com";
const LIST_ID = 926813; // The "starstomp" mailing list in SendPulse
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type SendPulseReply = { result?: boolean; message?: string };

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/** POST /api/subscribe  { email }  adds the email to your SendPulse mailing list. */
export async function POST(request: Request) {
  let body: { email?: unknown; website?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  // Only bots fill in the hidden box. Say thanks and save nothing.
  if (body?.website) return NextResponse.json({ ok: true, saved: true });
  if (email.length > 254 || !EMAIL.test(email)) {
    return fail("That email doesn’t look right. Check it and try again.", 400);
  }

  // This stays on the server, so the key never reaches the browser.
  const key = process.env.SENDPULSE_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV !== "production") return NextResponse.json({ ok: true, saved: false });
    console.error("SENDPULSE_API_KEY is missing, so the sign-up was not saved.");
    return fail("Sign-ups aren’t open yet. Please try again later.", 503);
  }

  try {
    const response = await fetch(`${SENDPULSE_URL}/addressbooks/${LIST_ID}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ emails: [email] }),
      signal: AbortSignal.timeout(8000),
    });
    const reply = (await response.json().catch(() => ({}))) as SendPulseReply;
    if (response.ok && reply.result === true) return NextResponse.json({ ok: true, saved: true });
    console.error("SendPulse refused the sign-up:", response.status, reply.message ?? "no message");
  } catch (reason) {
    console.error("SendPulse could not be reached:", reason);
  }
  return fail("The signal didn’t get through. Please try again in a minute.", 502);
}
