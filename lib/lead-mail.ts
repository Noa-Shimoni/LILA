const PLAIN_EMAIL = /^[^\s<>"']+@[^\s<>"']+\.[^\s<>"']+$/;
const FROM_ADDRESS =
  /^(?:[^<>\r\n]{1,80}<[^\s<>"']+@[^\s<>"']+\.[^\s<>"']+>|[^\s<>"']+@[^\s<>"']+\.[^\s<>"']+)$/;

type SendLeadInput = {
  scope: "workshop" | "waitlist";
  to: string;
  subject: string;
  replyTo: string;
  text: string;
};

export function isResendDeliveryAccepted(status: number, payload: unknown) {
  if (status < 200 || status >= 300 || !payload || typeof payload !== "object") {
    return false;
  }

  const id = (payload as { id?: unknown }).id;
  return typeof id === "string" && id.length > 0;
}

function safeError(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    return "empty response";
  }

  const data = payload as { name?: unknown; message?: unknown };
  const name = typeof data.name === "string" ? data.name : "error";
  const message = typeof data.message === "string" ? data.message : "";
  const redacted = message
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
    .slice(0, 180);

  return `${name}${redacted ? ` ${redacted}` : ""}`;
}

export async function sendLeadEmail(input: SendLeadInput) {
  const key = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.RESEND_FROM_EMAIL?.trim() ?? "";
  if (!key || !FROM_ADDRESS.test(from) || !PLAIN_EMAIL.test(input.to) || !PLAIN_EMAIL.test(input.replyTo)) {
    console.error(`${input.scope} delivery failed`, "not_configured");
    return { ok: false as const };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        reply_to: input.replyTo,
        text: input.text,
      }),
    });
    const payload = (await response.json().catch(() => null)) as unknown;
    if (!isResendDeliveryAccepted(response.status, payload)) {
      console.error(`${input.scope} delivery failed`, response.status, safeError(payload));
      return { ok: false as const };
    }

    return { ok: true as const, id: (payload as { id: string }).id };
  } catch {
    console.error(`${input.scope} delivery failed`, "network");
    return { ok: false as const };
  }
}
