import Link from "next/link";
import { Container } from "@/components/ui/Section";
import { pageMeta } from "@/lib/seo";
import { workshopTermsIntro, workshopTermsSections, workshopTermsUpdated } from "@/content/workshop-terms";

export const metadata = pageMeta(
  "תנאי הרשמה לסדנה | LILA",
  "תנאי ההרשמה לסדנת האם והבת, כולל שמירת מקום, תשלום במהלך הסדנה, מספר מקומות ומדיניות ביטולים.",
  "/workshops/terms",
);

export default function WorkshopTermsPage() {
  return (
    <Container className="max-w-2xl space-y-6 py-14">
      <p className="text-sm text-rose">
        <Link href="/workshops" className="underline-offset-4 hover:underline">
          סדנאות
        </Link>
        <span aria-hidden> / </span>
        תנאי הרשמה
      </p>
      <h1 className="font-serif text-4xl font-medium leading-snug">תנאי הרשמה ומדיניות ביטולים</h1>
      <p className="text-lg text-muted">{workshopTermsIntro}</p>
      <p className="text-sm text-muted">עודכן ב־{workshopTermsUpdated}</p>
      {workshopTermsSections.map((section) => (
        <section key={section.title} className="space-y-2">
          <h2 className="font-serif text-2xl">{section.title}</h2>
          <p className="text-muted">{section.body}</p>
        </section>
      ))}
    </Container>
  );
}
