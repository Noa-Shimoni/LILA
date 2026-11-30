import { waitlistNotifyEmail } from "@/content/site";
import { sendLeadEmail } from "@/lib/lead-mail";
import {
  isAllowedWaitlistOrigin,
  parseWaitlistJsonSize,
  validateWaitlistPayload,
} from "@/lib/waitlist-validation";
import { NextResponse } from "next/server";

const inbox = process.env.WAITLIST_NOTIFY_EMAIL?.trim() || waitlistNotifyEmail;

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 415 });
  }

  const requestUrl = new URL(request.url);
  if (!isAllowedWaitlistOrigin(request.headers.get("origin"), requestUrl)) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 403 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ ok: false, field: "form" }, { status: 400 });
  }

  if (!parseWaitlistJsonSize(request.headers.get("content-length"), rawBody)) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody) as unknown;
  } catch {
    return NextResponse.json({ ok: false, field: "form" }, { status: 400 });
  }

  const parsed = validateWaitlistPayload(body, requestUrl);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, field: parsed.field }, { status: 400 });
  }

  if (parsed.honeypot) {
    return NextResponse.json({ ok: true });
  }

  const { email, name, phone, pageUrl } = parsed.values;

  const sent = await sendLeadEmail({
    scope: "waitlist",
    to: inbox,
    subject: "LILA — הרשמה לערכה",
    replyTo: email,
    text: [
      `אימייל: ${email}`,
      `שם: ${name || "לא צוין"}`,
      `טלפון: ${phone || "לא צוין"}`,
      `עמוד: ${pageUrl}`,
    ].join("\n"),
  });
  if (!sent.ok) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
