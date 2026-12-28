import { daughterAges, type DaughterAge } from "@/content/workshops";
import { isWorkshopSessionId, type WorkshopSessionId } from "@/content/workshop-launch";
import {
  escapeForEmail,
  validateWaitlistEmail,
  validateWaitlistName,
  validateWaitlistPhone,
} from "@/lib/waitlist-validation";

const MAX_JSON_BYTES = 8_192;
const MAX_CITY_LENGTH = 40;
const MAX_COMMENTS_LENGTH = 500;
const MAX_URL_LENGTH = 1_000;
const CONTROL_CHARS = /[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;
const HTML_META = /[<>`"\\]/g;
const CITY_PATTERN = /^[\p{L}\p{M}](?:[\p{L}\p{M} '\u05F3\u2019\-]{0,38}[\p{L}\p{M}])?$/u;
const SOURCE_PATTERN = /^[a-z0-9-]{1,40}$/;
const ages = new Set<string>(daughterAges.map((item) => item.value));

const ALLOWED_KEYS = new Set([
  "motherName",
  "daughterName",
  "phone",
  "email",
  "age",
  "city",
  "session",
  "comments",
  "privacy",
  "terms",
  "marketing",
  "company",
  "pageUrl",
  "source",
  "startedAt",
]);

export type RegistrationField =
  | "motherName"
  | "daughterName"
  | "phone"
  | "email"
  | "age"
  | "city"
  | "session"
  | "comments"
  | "privacy"
  | "terms"
  | "marketing"
  | "form"
  | "full"
  | "duplicate"
  | "confirmAdditional"
  | "unavailable";

export type RegistrationValues = {
  motherName: string;
  daughterName: string;
  phone: string;
  email: string;
  age: DaughterAge;
  city: string;
  sessionId: WorkshopSessionId;
  comments: string;
  marketing: boolean;
  source: string;
};

function readString(value: unknown, maxLength: number) {
  if (value == null) {
    return "";
  }
  if (typeof value !== "string") {
    return null;
  }
  const cleaned = value.normalize("NFKC").replace(CONTROL_CHARS, "").replace(HTML_META, "").trim();
  if (cleaned.length > maxLength) {
    return null;
  }
  return cleaned;
}

export function registrationFieldErrors(input: {
  motherName: string;
  daughterName: string;
  phone: string;
  email: string;
  age: string;
  city: string;
  session: string;
  comments: string;
  privacy: boolean;
  terms: boolean;
}): RegistrationField[] {
  const errors: RegistrationField[] = [];
  if (!validateWaitlistName(input.motherName)) errors.push("motherName");
  if (!validateWaitlistName(input.daughterName)) errors.push("daughterName");
  if (!input.phone || validateWaitlistPhone(input.phone) === null) errors.push("phone");
  if (!validateWaitlistEmail(input.email)) errors.push("email");
  if (!ages.has(input.age)) errors.push("age");
  if (!CITY_PATTERN.test(input.city)) errors.push("city");
  if (!isWorkshopSessionId(input.session)) errors.push("session");
  if (input.comments.length > MAX_COMMENTS_LENGTH) errors.push("comments");
  if (!input.privacy) errors.push("privacy");
  if (!input.terms) errors.push("terms");
  return errors;
}

export function parseRegistrationJsonSize(contentLength: string | null, rawBody: string) {
  if (rawBody.length > MAX_JSON_BYTES) {
    return false;
  }
  if (contentLength) {
    const size = Number.parseInt(contentLength, 10);
    if (Number.isFinite(size) && size > MAX_JSON_BYTES) {
      return false;
    }
  }
  return true;
}

export function validateRegistrationPayload(body: unknown):
  | { ok: true; honeypot: true }
  | { ok: true; honeypot: false; values: RegistrationValues }
  | { ok: false; field: RegistrationField } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, field: "form" };
  }
  const record = body as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length === 0 || keys.some((key) => !ALLOWED_KEYS.has(key))) {
    return { ok: false, field: "form" };
  }

  const honey = readString(record.company, 80);
  if (honey === null) {
    return { ok: false, field: "form" };
  }
  if (honey) {
    return { ok: true, honeypot: true };
  }

  if (typeof record.startedAt !== "number" || !Number.isFinite(record.startedAt)) {
    return { ok: false, field: "form" };
  }
  const elapsed = Date.now() - record.startedAt;
  if (elapsed < -60_000 || elapsed > 1000 * 60 * 60 * 24) {
    return { ok: false, field: "form" };
  }

  const motherName = readString(record.motherName, 80);
  const daughterName = readString(record.daughterName, 80);
  const phone = readString(record.phone, 20);
  const email = readString(record.email, 254);
  const age = readString(record.age, 20);
  const city = readString(record.city, MAX_CITY_LENGTH);
  const session = readString(record.session, 40);
  const comments = readString(record.comments, MAX_COMMENTS_LENGTH);
  const source = readString(record.source, 40);
  const pageUrl = readString(record.pageUrl, MAX_URL_LENGTH);

  if (
    motherName === null ||
    daughterName === null ||
    phone === null ||
    email === null ||
    age === null ||
    city === null ||
    session === null ||
    comments === null ||
    source === null ||
    pageUrl === null
  ) {
    return { ok: false, field: "form" };
  }

  const errors = registrationFieldErrors({
    motherName,
    daughterName,
    phone,
    email,
    age,
    city,
    session,
    comments,
    privacy: record.privacy === true,
    terms: record.terms === true,
  });
  if (errors.length > 0) {
    return { ok: false, field: errors[0] };
  }
  if (record.marketing != null && typeof record.marketing !== "boolean") {
    return { ok: false, field: "marketing" };
  }
  const cleanEmail = validateWaitlistEmail(email);
  const cleanMother = validateWaitlistName(motherName);
  const cleanDaughter = validateWaitlistName(daughterName);
  const cleanPhone = validateWaitlistPhone(phone);
  if (!cleanEmail || !cleanMother || !cleanDaughter || !cleanPhone || !isWorkshopSessionId(session)) {
    return { ok: false, field: "form" };
  }

  const cleanSource = source || "workshops";
  if (!SOURCE_PATTERN.test(cleanSource)) {
    return { ok: false, field: "form" };
  }

  return {
    ok: true,
    honeypot: false,
    values: {
      motherName: escapeForEmail(cleanMother),
      daughterName: escapeForEmail(cleanDaughter),
      phone: escapeForEmail(cleanPhone),
      email: escapeForEmail(cleanEmail),
      age: age as DaughterAge,
      city: escapeForEmail(city),
      sessionId: session,
      comments: escapeForEmail(comments),
      marketing: record.marketing === true,
      source: cleanSource,
    },
  };
}
