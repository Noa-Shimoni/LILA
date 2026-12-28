/**
 * מקור אחד למועדים, לשעה, למשך, לקיבולת, למיקום ולמחיר.
 * כדי לשנות פרט של הסדנה: מעדכנים כאן בלבד.
 */

export const workshopLaunch = {
  registrationOpen: true,
  durationMinutes: 90,
  durationLabel: "שעה וחצי",
  capacityPairs: 10,
  capacityLabel: "עד 10 זוגות של אמהות ובנות",
  agesLabel: "9–11",
  audienceLabel: "אמהות ובנות בגילאי 9–11",
  location: "קיבוץ גלויות 45, תל אביב",
  priceAmount: 150,
  priceCurrency: "ILS",
  priceLabel: "150 ש״ח לזוג – אמא ובת",
  registrationClosesLabel: null as string | null,
  holdMinutes: 30,
  sessions: [
    {
      id: "2027-01-22",
      weekday: "יום שישי",
      date: "22.1.2027",
      time: "13:00",
      isoDate: "2027-01-22",
    },
    {
      id: "2027-01-24",
      weekday: "יום ראשון",
      date: "24.1.2027",
      time: "18:00",
      isoDate: "2027-01-24",
    },
  ],
} as const;

export type WorkshopSessionId = (typeof workshopLaunch.sessions)[number]["id"];
export type WorkshopSessionChoice = WorkshopSessionId;

export function sessionLabel(session: (typeof workshopLaunch.sessions)[number]) {
  return `${session.weekday}, ${session.date}, בשעה ${session.time}`;
}

export function sessionShortLabel(session: (typeof workshopLaunch.sessions)[number]) {
  return `${session.weekday}, ${session.date} · ${session.time}`;
}

export function sessionsSentence() {
  return workshopLaunch.sessions.map(sessionLabel).join(" · ");
}

export function locationLabel() {
  return workshopLaunch.location;
}

export function priceLabel() {
  return workshopLaunch.priceLabel;
}

export function registrationCloseLabel() {
  return workshopLaunch.registrationClosesLabel ?? "ההרשמה פתוחה עד שיתמלאו המקומות";
}

export const workshopSessionChoices = workshopLaunch.sessions.map((session) => ({
  value: session.id,
  label: sessionLabel(session),
}));

export function workshopSessionLabel(value: string) {
  return workshopSessionChoices.find((choice) => choice.value === value)?.label ?? value;
}

export function isWorkshopSessionId(value: string): value is WorkshopSessionId {
  return workshopLaunch.sessions.some((session) => session.id === value);
}

export const workshopFacts = [
  { label: "משך", value: workshopLaunch.durationLabel },
  { label: "משתתפות", value: workshopLaunch.capacityLabel },
  { label: "גיל", value: `בנות ${workshopLaunch.agesLabel}, יחד עם אמא` },
  { label: "מיקום", value: locationLabel() },
  { label: "מחיר", value: priceLabel() },
  { label: "הרשמה", value: registrationCloseLabel() },
] as const;
