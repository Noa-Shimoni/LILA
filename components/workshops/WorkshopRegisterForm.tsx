"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { track } from "@/components/analytics/track";
import { Button } from "@/components/ui/Button";
import { priceLabel, workshopSessionChoices } from "@/content/workshop-launch";
import { daughterAges, workshopSuccessMessage } from "@/content/workshops";
import {
  registrationFieldErrors,
  type RegistrationField,
} from "@/lib/workshop-registration-validation";

type Status = "idle" | "submitting" | "sent" | "error";

const messages: Record<RegistrationField, string> = {
  motherName: "נשמח לשם של האם. אותיות, רווחים ומקף.",
  daughterName: "נשמח לשם של הבת. אותיות, רווחים ומקף.",
  phone: "צריך נייד ישראלי, למשל 0501234567.",
  email: "כתובת המייל לא תקינה.",
  age: "בחרי את גיל הבת.",
  city: "כתבי את העיר באותיות.",
  session: "בחרי אחד משני המועדים.",
  comments: "ההערה ארוכה מדי, או שיש בה תווים שאי אפשר לשמור.",
  privacy: "כדי להמשיך, צריך לאשר את מדיניות הפרטיות.",
  terms: "כדי להמשיך, צריך לאשר את תנאי ההרשמה ומדיניות הביטולים.",
  marketing: "לא הצלחנו לקרוא את בחירת העדכונים. נסי שוב.",
  form: "לא הצלחנו לשלוח את בקשת ההרשמה. נסי שוב בעוד רגע.",
  full: "במועד הזה כבר אין מקום פנוי. אפשר לבחור את המועד השני, אם נשארו בו מקומות.",
  duplicate: "כבר יש הרשמה פעילה לבת הזו, עם המייל הזה ובמועד הזה.",
  confirmAdditional: "כבר יש הרשמה פעילה למייל הזה במועד הזה. אם זו בת נוספת, אשרי זאת לפני שמירת מקום נוסף.",
  unavailable: "אי אפשר לשלוח את בקשת ההרשמה כרגע. נסי שוב בעוד רגע.",
};

const focusId: Record<RegistrationField, string> = {
  motherName: "reg-mother",
  daughterName: "reg-daughter",
  phone: "reg-phone",
  email: "reg-email",
  age: "reg-age",
  city: "reg-city",
  session: "reg-session-2027-01-22",
  comments: "reg-comments",
  privacy: "reg-privacy",
  terms: "reg-terms",
  marketing: "reg-marketing",
  form: "reg-submit",
  full: "reg-session-2027-01-22",
  duplicate: "reg-email",
  confirmAdditional: "reg-email",
  unavailable: "reg-submit",
};

function readField(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function WorkshopRegisterForm({ source = "workshops" }: { source?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<RegistrationField[]>([]);
  const startedAt = useRef(0);
  const formStarted = useRef(false);

  if (startedAt.current === 0) {
    startedAt.current = Date.now();
  }

  function markStarted() {
    if (formStarted.current) {
      return;
    }
    formStarted.current = true;
    track("form_start", { source, form: "workshops" });
  }

  if (status === "sent") {
    return (
      <div className="lila-card grid gap-4" role="status">
        <p className="font-serif text-2xl leading-snug text-ink">{workshopSuccessMessage}</p>
      </div>
    );
  }

  return (
    <form
      className="lila-card relative grid gap-5"
      noValidate
      aria-busy={status === "submitting"}
      onFocus={markStarted}
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const payload = {
          motherName: readField(data.get("motherName")),
          daughterName: readField(data.get("daughterName")),
          phone: readField(data.get("phone")),
          email: readField(data.get("email")),
          age: readField(data.get("age")),
          city: readField(data.get("city")),
          session: readField(data.get("session")),
          comments: readField(data.get("comments")),
          privacy: data.get("privacy") === "on",
          terms: data.get("terms") === "on",
          marketing: data.get("marketing") === "on",
          company: readField(data.get("company")),
          pageUrl: window.location.href,
          source,
          startedAt: startedAt.current,
        };

        const localErrors = registrationFieldErrors({
          motherName: payload.motherName,
          daughterName: payload.daughterName,
          phone: payload.phone,
          email: payload.email,
          age: payload.age,
          city: payload.city,
          session: payload.session,
          comments: payload.comments,
          privacy: payload.privacy,
          terms: payload.terms,
        });
        if (localErrors.length > 0) {
          setErrors(localErrors);
          setStatus("error");
          track("form_error", { source, field: localErrors[0] });
          window.setTimeout(() => {
            document.getElementById(focusId[localErrors[0]])?.focus();
          }, 0);
          return;
        }

        setStatus("submitting");
        setErrors([]);

        try {
          const response = await fetch("/api/workshops/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const result = (await response.json().catch(() => null)) as
            | {
                ok?: boolean;
                received?: boolean;
                field?: RegistrationField;
              }
            | null;

          if (!response.ok || !result?.ok || result.received !== true) {
            const field = result?.field ?? "form";
            setErrors([field]);
            setStatus("error");
            track("form_error", { source, field });
            window.setTimeout(() => {
              document.getElementById(focusId[field])?.focus();
            }, 0);
            return;
          }

          track("lead", { source, form: "workshops" });
          setStatus("sent");
        } catch {
          setErrors(["form"]);
          setStatus("error");
          track("form_error", { source, field: "form" });
        }
      }}
    >
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`${source}-company`}>חברה</label>
        <input id={`${source}-company`} name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="rounded-2xl bg-lilac/50 px-4 py-3">
        <p className="font-medium text-ink">{priceLabel()}</p>
        <p className="mt-1 text-sm text-muted">המחיר הוא לזוג: אמא ובת. התשלום ייגבה במהלך הסדנה, לא בעת ההרשמה.</p>
      </div>

      <p className="text-sm text-muted">שדות עם כוכבית הם חובה.</p>

      {errors.length > 0 ? (
        <p role="alert" className="rounded-2xl bg-blush/70 px-4 py-3 text-sm font-medium text-rose-deep">
          {messages[errors[0]]}
        </p>
      ) : null}

      <Field
        id="reg-mother"
        name="motherName"
        label="שם האם"
        required
        autoComplete="name"
        maxLength={80}
        error={errors.includes("motherName") ? messages.motherName : ""}
      />
      <Field
        id="reg-daughter"
        name="daughterName"
        label="שם הבת"
        required
        autoComplete="off"
        maxLength={80}
        error={errors.includes("daughterName") ? messages.daughterName : ""}
      />
      <Field
        id="reg-phone"
        name="phone"
        label="נייד"
        required
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        maxLength={20}
        error={errors.includes("phone") ? messages.phone : ""}
      />
      <Field
        id="reg-email"
        name="email"
        label="אימייל"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        maxLength={254}
        error={errors.includes("email") ? messages.email : ""}
      />

      <div>
        <label className="lila-label" htmlFor="reg-age">
          גיל הבת <RequiredMark />
        </label>
        <select
          id="reg-age"
          name="age"
          required
          defaultValue=""
          aria-invalid={errors.includes("age")}
          aria-describedby={errors.includes("age") ? "reg-age-error" : undefined}
          className="lila-field"
        >
          <option value="" disabled>
            בחרי גיל
          </option>
          {daughterAges.map((age) => (
            <option key={age.value} value={age.value}>
              {age.label}
            </option>
          ))}
        </select>
        {errors.includes("age") ? (
          <p id="reg-age-error" className="lila-error">
            {messages.age}
          </p>
        ) : null}
      </div>

      <Field
        id="reg-city"
        name="city"
        label="עיר"
        required
        autoComplete="address-level2"
        maxLength={40}
        error={errors.includes("city") ? messages.city : ""}
      />

      <fieldset>
        <legend className="lila-label">
          לאיזה מועד לבקש מקום? <RequiredMark />
        </legend>
        <div className="grid gap-2">
          {workshopSessionChoices.map((option) => (
            <label
              key={option.value}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl bg-white px-4 ring-1 ring-ink/10 has-[:checked]:bg-blush/50 has-[:checked]:ring-rose"
            >
              <input
                id={`reg-session-${option.value}`}
                type="radio"
                name="session"
                value={option.value}
                className="size-5 accent-[var(--color-rose-deep)]"
              />
              <span className="flex-1">{option.label}</span>
            </label>
          ))}
        </div>
        {errors.includes("session") ? <p className="lila-error">{messages.session}</p> : null}
      </fieldset>

      <div>
        <label className="lila-label" htmlFor="reg-comments">
          הערות נוספות <span className="font-normal text-muted">(לא חובה)</span>
        </label>
        <textarea
          id="reg-comments"
          name="comments"
          rows={4}
          maxLength={500}
          aria-invalid={errors.includes("comments")}
          className="lila-field min-h-28"
        />
        {errors.includes("comments") ? <p className="lila-error">{messages.comments}</p> : null}
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id="reg-privacy"
            name="privacy"
            type="checkbox"
            required
            aria-invalid={errors.includes("privacy")}
            className="mt-1 size-5 accent-[var(--color-rose-deep)]"
          />
          <label htmlFor="reg-privacy" className="text-sm leading-relaxed">
            קראתי את מדיניות הפרטיות ואני מסכימה ש־LILA תשמור את הפרטים כדי לבדוק את בקשת ההרשמה.
            <RequiredMark />
          </label>
        </div>
        <Link href="/privacy" className="mt-2 inline-flex min-h-11 items-center text-sm text-rose underline">
          למדיניות הפרטיות
        </Link>
        {errors.includes("privacy") ? <p className="lila-error">{messages.privacy}</p> : null}
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id="reg-terms"
            name="terms"
            type="checkbox"
            required
            aria-invalid={errors.includes("terms")}
            className="mt-1 size-5 accent-[var(--color-rose-deep)]"
          />
          <label htmlFor="reg-terms" className="text-sm leading-relaxed">
            קראתי ואני מאשרת את תנאי ההרשמה ואת מדיניות הביטולים.
            <RequiredMark />
          </label>
        </div>
        <Link href="/workshops/terms" className="mt-2 inline-flex min-h-11 items-center text-sm text-rose underline">
          לתנאי ההרשמה ולמדיניות הביטולים
        </Link>
        {errors.includes("terms") ? <p className="lila-error">{messages.terms}</p> : null}
      </div>

      <div className="flex items-start gap-3">
        <input
          id="reg-marketing"
          name="marketing"
          type="checkbox"
          className="mt-1 size-5 accent-[var(--color-rose-deep)]"
        />
        <label htmlFor="reg-marketing" className="text-sm leading-relaxed">
          אני מאשרת לקבל עדכונים מ־LILA על סדנאות, תכנים ומוצרים. אפשר לבטל בכל רגע. זו בחירה נפרדת,
          והיא לא מסומנת מראש.
        </label>
      </div>

      {errors.includes("form") ? (
        <p role="alert" className="lila-error">
          {messages.form}
        </p>
      ) : null}

      <Button id="reg-submit" type="submit" disabled={status === "submitting"} className="w-full sm:w-auto">
        {status === "submitting" ? "שולחות את הבקשה…" : "לשלוח בקשת הרשמה"}
      </Button>
    </form>
  );
}

function RequiredMark() {
  return (
    <span aria-hidden className="text-rose">
      {" "}
      *
    </span>
  );
}

function Field({
  id,
  name,
  label,
  error,
  type = "text",
  required = false,
  autoComplete,
  inputMode,
  maxLength,
}: {
  id: string;
  name: string;
  label: string;
  error: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  inputMode?: "tel" | "email" | "text";
  maxLength?: number;
}) {
  return (
    <div>
      <label className="lila-label" htmlFor={id}>
        {label}
        {required ? <RequiredMark /> : null}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        autoCapitalize={type === "email" ? "none" : undefined}
        spellCheck={type === "email" ? false : undefined}
        className="lila-field"
      />
      {error ? (
        <p id={`${id}-error`} className="lila-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
