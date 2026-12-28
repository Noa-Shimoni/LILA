import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { waitlistNotifyEmail } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta(
  "בקשת הרשמה לסדנה | LILA",
  "בקשת ההרשמה לסדנת האם והבת נבדקת ידנית. אין כאן אישור סופי.",
  "/workshops",
);

export default function WorkshopThanksPage() {
  return (
    <Container className="max-w-xl py-14">
      <div className="lila-card grid gap-4">
        <h1 className="font-serif text-3xl">אין כאן אישור הרשמה אוטומטי</h1>
        <p className="text-muted">
          אם שלחתן את הטופס והמייל הגיע, נבדוק זמינות ונשלח אישור סופי בהקדם. התשלום ייגבה במהלך
          הסדנה.
        </p>
        <p className="text-muted">
          לשאלה:{" "}
          <a className="text-rose underline" href={`mailto:${waitlistNotifyEmail}`}>
            {waitlistNotifyEmail}
          </a>
        </p>
        <Button href="/workshops#register">לחזרה להרשמה</Button>
      </div>
    </Container>
  );
}
