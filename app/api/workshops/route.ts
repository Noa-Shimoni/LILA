import { waitlistNotifyEmail } from "@/content/site";
import { sendLeadEmail } from "@/lib/lead-mail";
import { sendMetaLead } from "@/lib/meta";
import { isAllowedWaitlistOrigin } from "@/lib/waitlist-validation";
import {
  parseWorkshopJsonSize,
  validateWorkshopPayload,
} from "@/lib/workshop-validation";
import { NextResponse } from "next/server";

const inbox = waitlistNotifyEmail;
const hits = new Map<string, number[]>();

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 8) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 415 });
  }

  const requestUrl = new URL(request.url);
  if (!isAllowedWaitlistOrigin(request.headers.get("origin"), requestUrl)) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 403 });
  }

  if (isRateLimited(clientIp(request))) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 429 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ ok: false, field: "form" }, { status: 400 });
  }

  if (!parseWorkshopJsonSize(request.headers.get("content-length"), rawBody)) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody) as unknown;
  } catch {
    return NextResponse.json({ ok: false, field: "form" }, { status: 400 });
  }

  const parsed = validateWorkshopPayload(body, requestUrl);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, field: parsed.field }, { status: 400 });
  }
  if (parsed.honeypot) {
    return NextResponse.json({ ok: true });
  }

  const lead = parsed.values;
  const utmLines = Object.entries(lead.utm)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");

  const sent = await sendLeadEmail({
    scope: "workshop",
    to: inbox,
    subject: "LILA — עניין בסדנה",
    replyTo: lead.email,
    text: [
      `שם: ${lead.name}`,
      `אימייל: ${lead.email}`,
      `נייד: ${lead.phone || "לא צוין"}`,
      `גיל הבת: ${lead.ageLabel}`,
      `עיר: ${lead.city}`,
      `עניין: ${lead.interestLabel}`,
      `הערות: ${lead.comments || "לא צוין"}`,
      `עדכונים: ${lead.marketing ? "כן" : "לא"}`,
      `מקור: ${lead.source}`,
      `UTM: ${utmLines || "לא צוין"}`,
      `הפניה: ${lead.referrer || "לא צוין"}`,
      `עמוד: ${lead.pageUrl}`,
    ].join("\n"),
  });
  if (!sent.ok) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 502 });
  }

  if (lead.analyticsConsent) {
    await sendMetaLead({
      eventId: lead.eventId,
      pageUrl: lead.pageUrl,
      source: lead.source,
      interest: lead.interest,
      clientIp: clientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });
  }

  return NextResponse.json({ ok: true });
}
