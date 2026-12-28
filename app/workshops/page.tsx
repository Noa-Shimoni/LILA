import Link from "next/link";
import { Character, Garland } from "@/components/illustrations/Characters";
import { Daisy, Flower, Spark, Sprig } from "@/components/illustrations/Motifs";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { WorkshopRegisterForm } from "@/components/workshops/WorkshopRegisterForm";
import { pageSeo } from "@/content/seo";
import {
  locationLabel,
  priceLabel,
  sessionLabel,
  workshopFacts,
  workshopLaunch,
} from "@/content/workshop-launch";
import {
  activities,
  learningCards,
  workshopFaqs,
  workshopHero,
  workshopWhyTogether,
} from "@/content/workshops";
import { getSiteUrl } from "@/lib/seo";

export const metadata = pageSeo.workshops;

const tones: Record<string, string> = {
  blush: "bg-blush/75",
  lilac: "bg-lilac/75",
  mint: "bg-sage/80",
  butter: "bg-peach/80",
};

const learningIcons = [Flower, Spark, Daisy, Sprig];

export default function WorkshopsPage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "סדנת אם ובת של LILA",
    description: workshopHero.lead,
    inLanguage: "he-IL",
    url: `${siteUrl}/workshops`,
    isPartOf: {
      "@type": "WebSite",
      name: "LILA",
      url: siteUrl,
    },
    about: "סדנת אם ובת לקראת גיל ההתבגרות והווסת הראשונה",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden pb-12 pt-10 sm:pt-16">
        <Flower className="pointer-events-none absolute -left-6 top-6 hidden h-28 w-28 sm:block" />
        <Container className="relative grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="text-sm text-rose">
              <Link href="/" className="underline-offset-4 hover:underline">
                דף הבית
              </Link>
              <span aria-hidden> / </span>
              סדנאות
            </p>
            <p className="mt-4 text-sm font-medium text-rose">סדנת אם ובת · ההרשמה פתוחה</p>
            <h1 className="mt-4 text-balance font-serif text-4xl font-medium leading-snug tracking-tight sm:text-5xl">
              {workshopHero.title}
            </h1>
            <p className="mt-5 text-lg text-muted">{workshopHero.lead}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {workshopLaunch.sessions.map((session) => (
                <li
                  key={session.id}
                  className="rounded-full bg-white/80 px-4 py-2 text-sm ring-1 ring-ink/10"
                >
                  {sessionLabel(session)}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-muted">
              {workshopLaunch.durationLabel} · {workshopLaunch.capacityLabel} · גילאי{" "}
              {workshopLaunch.agesLabel}
            </p>
            <div className="mt-8">
              <Button href="#register" trackId="workshop-hero" className="w-full sm:w-auto">
                {workshopHero.cta}
              </Button>
            </div>
          </div>
          <Character name="together" priority className="mx-auto h-72 w-auto sm:h-96" />
        </Container>
      </section>
      <Garland />

      <section id="learn" className="scroll-mt-24 bg-white/40 py-16 sm:py-24">
        <Container>
          <h2 className="max-w-3xl font-serif text-3xl font-medium leading-snug sm:text-4xl">
            מה תלמדו ותחוו
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            היכרות עם השינויים בגוף, הסבר נגיש על המחזור, שיחה פתוחה, והיכרות עם מוצרי הווסת. הכול
            בקצב רגוע, ובגובה העיניים.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {learningCards.map((card, index) => {
              const Icon = learningIcons[index] ?? Flower;
              return (
                <li key={card.title} className={`rounded-[1.75rem] p-6 ring-1 ring-ink/10 ${tones[card.tone]}`}>
                  <Icon className="h-14 w-14" />
                  <h3 className="mt-4 font-serif text-2xl">{card.title}</h3>
                  <p className="mt-2 text-muted">{card.text}</p>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <Character name="bouquet" decorative className="mb-4 h-28 w-auto" />
          <h2 className="max-w-3xl font-serif text-3xl font-medium leading-snug sm:text-4xl">
            חוויה משותפת, לא הרצאה
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            הסדנה בנויה כפעילות חווייתית ואינטראקטיבית. בין הדברים שאפשר לפגוש במפגש:
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {activities.map((activity) => (
              <li key={activity.title} className="rounded-[1.75rem] bg-powder/70 p-5 ring-1 ring-ink/10">
                <h3 className="font-serif text-xl">{activity.title}</h3>
                <p className="mt-2 text-sm text-muted">{activity.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-white/40 py-16 sm:py-24">
        <Container>
          <h2 className="max-w-3xl font-serif text-3xl font-medium leading-snug sm:text-4xl">
            למה כדאי להגיע יחד
          </h2>
          <ul className="mt-8 grid gap-4 lg:grid-cols-3">
            {workshopWhyTogether.map((item) => (
              <li key={item.title} className="rounded-[1.75rem] bg-lilac/55 p-6 ring-1 ring-ink/10">
                <h3 className="font-serif text-2xl">{item.title}</h3>
                <p className="mt-2 text-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-peach/40 py-16 sm:py-24">
        <Container className="grid gap-6 lg:grid-cols-2">
          <div className="lila-card">
            <Character name="hug" className="mb-4 h-44 w-auto" />
            <h2 className="font-serif text-3xl">למי זה מתאים</h2>
            <div className="mt-4 space-y-4 text-muted">
              <p>
                {`הסדנה מיועדת לאמהות ולבנות בגילאי ${workshopLaunch.agesLabel}. זה הזמן להכיר את ההתבגרות לפני שהמחזור הראשון מגיע, בלי לחץ ובלי דרמה.`}
              </p>
              <p>
                לא כל הילדות מתפתחות באותו גיל. אם הגיל קצת אחר והשיחה כבר רלוונטית, אפשר לכתוב את
                הגיל בטופס.
              </p>
            </div>
          </div>
          <div>
            <h2 className="font-serif text-3xl">הפרטים</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {workshopFacts.map((fact) => (
                <div key={fact.label} className="rounded-[1.5rem] bg-white/75 p-5 ring-1 ring-ink/10">
                  <dt className="text-sm font-medium text-rose">{fact.label}</dt>
                  <dd className="mt-1 font-serif text-2xl">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 space-y-2 text-muted">
              <p>מועדים:</p>
              <ul className="space-y-1">
                {workshopLaunch.sessions.map((session) => (
                  <li key={session.id}>{sessionLabel(session)}</li>
                ))}
              </ul>
              <p>
                {locationLabel()} · {priceLabel()}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container>
          <h2 className="max-w-3xl font-serif text-3xl font-medium leading-snug sm:text-4xl">
            שאלות נפוצות
          </h2>
          <div className="mt-8">
            <Accordion items={[...workshopFaqs]} />
          </div>
        </Container>
      </section>

      <section id="register" className="scroll-mt-24 bg-white/40 py-16 sm:py-24">
        <Container className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Character name="girl-book" decorative className="mb-4 h-40 w-auto" />
            <h2 className="text-balance font-serif text-3xl font-medium leading-snug sm:text-4xl">
              הרשמה לסדנה
            </h2>
            <p className="mt-4 text-lg text-muted">
              {`ממלאים את פרטי האם והבת ובוחרים מועד. המחיר הוא ${priceLabel()}. הבקשה נשלחת אל LILA, ואנחנו בודקות זמינות ושולחות אישור סופי. התשלום ייגבה במהלך הסדנה. ${workshopLaunch.capacityLabel} בכל מועד.`}
            </p>
            <ul className="mt-6 space-y-3 text-muted">
              <li>
                {locationLabel()} · {workshopLaunch.durationLabel}
              </li>
              <li>אחרי שליחת הטופס נבדוק זמינות ונשלח אישור סופי.</li>
              <li>עדכונים נוספים נשלחים רק אם סימנת זאת בנפרד.</li>
            </ul>
          </div>
          <WorkshopRegisterForm source="workshops" />
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container className="rounded-[2rem] bg-lilac/55 px-6 py-10 text-center ring-1 ring-ink/10 sm:px-10">
          <h2 className="text-balance font-serif text-3xl font-medium leading-snug sm:text-4xl">
            השיחה יכולה להתחיל עכשיו, בקצב שלכן.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
            {workshopLaunch.durationLabel} יחד. ידע, שאלות, וזמן להיות שם בשבילה לפני שהמחזור מגיע.
          </p>
          <div className="mt-8">
            <Button href="#register" trackId="workshop-final" className="w-full sm:w-auto">
              להרשמה לסדנה
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
