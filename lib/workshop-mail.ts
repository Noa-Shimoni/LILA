import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { waitlistNotifyEmail } from "@/content/site";
import { locationLabel, priceLabel, workshopSessionLabel } from "@/content/workshop-launch";
import { sendLeadEmail } from "@/lib/lead-mail";
import type { RegistrationValues } from "@/lib/workshop-registration-validation";

const DATA_DIR = path.join(process.cwd(), ".data");
const MAIL_PREVIEW_FILE = path.join(DATA_DIR, "last-workshop-mail.json");

export function teamRegistrationText(registration: RegistrationValues) {
  const session = workshopSessionLabel(registration.sessionId);
  return [
    "התקבלה בקשת הרשמה לסדנה.",
    "סטטוס: ממתינה לבדיקת זמינות ולאישור ידני.",
    "",
    `שם האם: ${registration.motherName}`,
    `שם הבת: ${registration.daughterName}`,
    `גיל הבת: ${registration.age}`,
    `נייד: ${registration.phone}`,
    `אימייל: ${registration.email}`,
    `עיר: ${registration.city}`,
    `מועד: ${session}`,
    `כתובת: ${locationLabel()}`,
    `מחיר: ${priceLabel()}`,
    "התשלום ייגבה במהלך הסדנה. באתר אין סליקה ואין חיוב.",
    `הערות: ${registration.comments || "לא צוין"}`,
    `עדכונים: ${registration.marketing ? "כן" : "לא"}`,
    `מקור: ${registration.source}`,
  ].join("\n");
}

function emailsDisabled() {
  return process.env.WORKSHOP_DISABLE_EMAIL?.trim() === "1";
}

async function saveMailPreview(payload: unknown) {
  // Local preview only. Vercel has a read-only filesystem, and a write
  // failure must never change whether registration succeeded.
  if (process.env.VERCEL) {
    return;
  }

  try {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(MAIL_PREVIEW_FILE, JSON.stringify(payload, null, 2), "utf8");
  } catch {
    console.error("workshop", "mail preview skipped");
  }
}

export async function sendRegistrationEmail(registration: RegistrationValues) {
  const teamText = teamRegistrationText(registration);
  const preview = {
    skipped: emailsDisabled(),
    team: {
      to: waitlistNotifyEmail,
      subject: "LILA — בקשת הרשמה לסדנה",
      text: teamText,
    },
  };

  if (emailsDisabled()) {
    await saveMailPreview(preview);
    return { ok: false as const, skipped: true as const };
  }

  const toTeam = await sendLeadEmail({
    scope: "workshop",
    to: waitlistNotifyEmail,
    subject: preview.team.subject,
    replyTo: registration.email,
    text: teamText,
  });

  await saveMailPreview({
    ...preview,
    skipped: false,
    delivered: { team: toTeam.ok },
  });

  return { ok: toTeam.ok, skipped: false as const };
}
