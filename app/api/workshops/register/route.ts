import { isAllowedWorkshopOrigin } from "@/lib/workshop-env";
import {
  parseRegistrationJsonSize,
  validateRegistrationPayload,
} from "@/lib/workshop-registration-validation";
import { sendRegistrationEmail } from "@/lib/workshop-mail";
import { NextResponse } from "next/server";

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
  if (recent.length >= 40) {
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
  if (!isAllowedWorkshopOrigin(request.headers.get("origin"), requestUrl)) {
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

  if (!parseRegistrationJsonSize(request.headers.get("content-length"), rawBody)) {
    return NextResponse.json({ ok: false, field: "form" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody) as unknown;
  } catch {
    return NextResponse.json({ ok: false, field: "form" }, { status: 400 });
  }

  const parsed = validateRegistrationPayload(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, field: parsed.field }, { status: 400 });
  }
  if (parsed.honeypot) {
    return NextResponse.json({ ok: true });
  }

  try {
    const sent = await sendRegistrationEmail(parsed.values);
    if (!sent.ok) {
      return NextResponse.json({ ok: false, field: "form" }, { status: 502 });
    }
  } catch {
    return NextResponse.json({ ok: false, field: "form" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, received: true });
}
