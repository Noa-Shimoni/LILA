import {
  locationLabel,
  priceLabel,
  sessionsSentence,
  workshopLaunch,
} from "@/content/workshop-launch";

export const workshopTermsUpdated = "28.12.2026";

export const workshopTermsIntro =
  "תנאי ההרשמה לסדנת האם והבת של LILA. שליחת הטופס היא בקשת הרשמה, והמקום מאושר ידנית אחרי בדיקת זמינות.";

export const workshopTermsSections = [
  {
    title: "מה כוללת ההרשמה",
    body: `ההרשמה היא לזוג: אמא ובת. הסדנה נמשכת ${workshopLaunch.durationLabel}, ומיועדת לבנות בגילאי ${workshopLaunch.agesLabel}. המחיר הוא ${priceLabel()}. המיקום: ${locationLabel()}. המועדים: ${sessionsSentence()}.`,
  },
  {
    title: "מספר המקומות",
    body: `בכל מועד יש עד ${workshopLaunch.capacityPairs} זוגות. שליחת הטופס אינה אישור סופי. LILA בודקת זמינות ומאשרת מקום ידנית. אם המועד מלא, נעדכן שלא ניתן לאשר את הבקשה.`,
  },
  {
    title: "תשלום",
    body: `המחיר הוא ${priceLabel()}. התשלום ייגבה במהלך הסדנה, לא בעת ההרשמה. באתר אין סליקה ואין חיוב בזמן ההרשמה.`,
  },
  {
    title: "מדיניות ביטולים",
    body: "טיוטה לאישור: ביטול עד 7 ימים לפני המועד משחרר את המקום. פחות מ־7 ימים לפני המועד אפשר לבקש העברה למועד השני, אם נשאר מקום. אם LILA מבטלת את המפגש, נעדכן את הנרשמות. עד לאישור הנוסח הסופי, ביטול או שינוי מתבצעים בפנייה אל lila@lilakit.com.",
  },
  {
    title: "פרטיות",
    body: "נשמרים פרטי האם והבת והמועד שנבחר, כדי לבדוק את בקשת ההרשמה ולנהל את המקומות. אפשר לבקש מחיקה לפי מדיניות הפרטיות.",
  },
] as const;
