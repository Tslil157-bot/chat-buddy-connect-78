export type BusinessType = "fruits" | "realestate" | "ambulance" | "cellular" | "restaurant" | "beauty" | "gym" | "lawyer" | "clinic" | "cleaning" | "garage" | "insurance" | "photography" | "pets" | "flowers" | "travel";

export interface ChatOption {
  label: string;
  emoji?: string;
  nextStepId: string;
  /** value to store for this step */
  value?: string;
}

export interface ChatStep {
  id: string;
  messages: string[];
  options: ChatOption[];
  /** if true, this is a final step (summary / WhatsApp) */
  isFinal?: boolean;
  /** collect field name */
  collectField?: string;
}

export interface ChatFlow {
  businessType: BusinessType;
  businessName: string;
  businessEmoji: string;
  greeting: string;
  exitIntentMessage: string;
  idleReminderMessage: string;
  whatsappNumber: string;
  steps: ChatStep[];
}

export const chatFlows: Record<BusinessType, ChatFlow> = {
  fruits: {
    businessType: "fruits",
    businessName: "חנות פירות טריים",
    businessEmoji: "🍎",
    greeting: "שלום! 🍊 ברוכים הבאים לחנות הפירות שלנו. איך נוכל לעזור לך היום?",
    exitIntentMessage: "רגע לפני שאתה יוצא 🙂 רוצה שנכין לך סל פירות מוכן או מבצע מיוחד להיום?",
    idleReminderMessage: "עדיין כאן? 🍉 אשמח לעזור לך לבחור את הפירות המושלמים!",
    whatsappNumber: "972501234567",
    steps: [
      {
        id: "start",
        messages: ["שלום! 🍊 ברוכים הבאים לחנות הפירות שלנו.", "איך נוכל לעזור לך היום?"],
        options: [
          { label: "🧺 הזמנת סל פירות", nextStepId: "basket_size" },
          { label: "🔥 מבצעים והנחות", nextStepId: "deals" },
          { label: "🚚 משלוח עד הבית", nextStepId: "delivery" },
          { label: "💬 דבר עם נציג", nextStepId: "human" },
        ],
      },
      {
        id: "basket_size",
        messages: ["בחירה מצוינת! 🧺 איזה גודל סל תרצה?"],
        collectField: "basketSize",
        options: [
          { label: "🟢 סל קטן - ₪49", value: "small", nextStepId: "fruit_type" },
          { label: "🟡 סל בינוני - ₪79", value: "medium", nextStepId: "fruit_type" },
          { label: "🔴 סל גדול - ₪119", value: "large", nextStepId: "fruit_type" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "fruit_type",
        messages: ["מעולה! איזה סוג פירות תעדיף?"],
        collectField: "fruitType",
        options: [
          { label: "🍎 פירות עונה", value: "seasonal", nextStepId: "extras" },
          { label: "🥭 פירות אקזוטיים", value: "exotic", nextStepId: "extras" },
          { label: "🫐 מיקס של הכל", value: "mix", nextStepId: "extras" },
          { label: "⬅️ חזרה", nextStepId: "basket_size" },
        ],
      },
      {
        id: "extras",
        messages: ["רוצה להוסיף משהו מיוחד?"],
        collectField: "extras",
        options: [
          { label: "🍫 שוקולד בלגי", value: "chocolate", nextStepId: "summary" },
          { label: "🌸 פרחים", value: "flowers", nextStepId: "summary" },
          { label: "🎀 עטיפת מתנה", value: "gift_wrap", nextStepId: "summary" },
          { label: "❌ בלי תוספות", value: "none", nextStepId: "summary" },
        ],
      },
      {
        id: "deals",
        messages: ["🔥 המבצעים החמים שלנו היום:", "• 2 ק\"ג תותים ב-₪20\n• סל עונתי + משלוח חינם ב-₪89\n• 3 ק\"ג מנגו ב-₪35"],
        options: [
          { label: "🧺 רוצה להזמין", nextStepId: "basket_size" },
          { label: "💬 שאלה נוספת", nextStepId: "start" },
        ],
      },
      {
        id: "delivery",
        messages: ["🚚 אנחנו מבצעים משלוחים בכל יום!", "• משלוח חינם בהזמנה מעל ₪80\n• משלוח עד 3 שעות\n• איזורי חלוקה: גוש דן"],
        options: [
          { label: "🧺 רוצה להזמין", nextStepId: "basket_size" },
          { label: "💬 שאלה נוספת", nextStepId: "start" },
        ],
      },
      {
        id: "summary",
        messages: ["מצוין! 🎉 ההזמנה שלך מוכנה. נשמח לסיים את ההזמנה ב-WhatsApp ולתאם משלוח."],
        isFinal: true,
        options: [
          { label: "📱 המשך ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
      {
        id: "human",
        messages: ["אין בעיה! 😊 נציג שלנו ישמח לדבר איתך. תוכל ליצור קשר ב-WhatsApp:"],
        isFinal: true,
        options: [
          { label: "📱 שלח הודעה ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חזרה לתפריט", nextStepId: "start" },
        ],
      },
    ],
  },

  realestate: {
    businessType: "realestate",
    businessName: "נדל\"ן ישראלי",
    businessEmoji: "🏠",
    greeting: "שלום! 🏠 ברוכים הבאים. נעזור לך למצוא את הנכס המושלם!",
    exitIntentMessage: "רגע לפני שאתה יוצא 🙂 רוצה לראות נכסים שהתווספו היום? או לקבוע סיור חינם?",
    idleReminderMessage: "עדיין מחפש? 🏡 אשמח לעזור לך למצוא את הנכס שמתאים לך!",
    whatsappNumber: "972501234568",
    steps: [
      {
        id: "start",
        messages: ["שלום! 🏠 ברוכים הבאים.", "מה מעניין אותך היום?"],
        options: [
          { label: "🔑 קנייה", nextStepId: "buy_area" },
          { label: "🏷️ השכרה", nextStepId: "rent_area" },
          { label: "💰 מכירה", nextStepId: "sell" },
          { label: "💬 ייעוץ חינם", nextStepId: "human" },
        ],
      },
      {
        id: "buy_area",
        messages: ["מעולה! 🔑 באיזה אזור אתה מחפש?"],
        collectField: "area",
        options: [
          { label: "🏙️ תל אביב", value: "tel_aviv", nextStepId: "buy_type" },
          { label: "🌳 רמת גן", value: "ramat_gan", nextStepId: "buy_type" },
          { label: "🌊 הרצליה", value: "herzliya", nextStepId: "buy_type" },
          { label: "📍 אזור אחר", value: "other", nextStepId: "buy_type" },
        ],
      },
      {
        id: "buy_type",
        messages: ["איזה סוג נכס מעניין אותך?"],
        collectField: "propertyType",
        options: [
          { label: "🏢 דירה", value: "apartment", nextStepId: "buy_rooms" },
          { label: "🏠 בית פרטי", value: "house", nextStepId: "buy_rooms" },
          { label: "🏗️ פרויקט חדש", value: "new_project", nextStepId: "buy_rooms" },
          { label: "⬅️ חזרה", nextStepId: "buy_area" },
        ],
      },
      {
        id: "buy_rooms",
        messages: ["כמה חדרים אתה מחפש?"],
        collectField: "rooms",
        options: [
          { label: "2-3 חדרים", value: "2-3", nextStepId: "buy_budget" },
          { label: "4 חדרים", value: "4", nextStepId: "buy_budget" },
          { label: "5+ חדרים", value: "5+", nextStepId: "buy_budget" },
          { label: "⬅️ חזרה", nextStepId: "buy_type" },
        ],
      },
      {
        id: "buy_budget",
        messages: ["מה התקציב שלך?"],
        collectField: "budget",
        options: [
          { label: "עד 1.5M ₪", value: "1.5m", nextStepId: "buy_summary" },
          { label: "1.5-2.5M ₪", value: "2.5m", nextStepId: "buy_summary" },
          { label: "2.5-4M ₪", value: "4m", nextStepId: "buy_summary" },
          { label: "4M+ ₪", value: "4m+", nextStepId: "buy_summary" },
        ],
      },
      {
        id: "buy_summary",
        messages: ["מצוין! 🎉 יש לנו נכסים שמתאימים לך. נשמח לקבוע סיור חינם!"],
        isFinal: true,
        options: [
          { label: "📱 קבע סיור ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חיפוש חדש", nextStepId: "start" },
        ],
      },
      {
        id: "rent_area",
        messages: ["השכרה! 🏷️ באיזה אזור?"],
        collectField: "area",
        options: [
          { label: "🏙️ תל אביב", value: "tel_aviv", nextStepId: "rent_budget" },
          { label: "🌳 רמת גן", value: "ramat_gan", nextStepId: "rent_budget" },
          { label: "🌊 הרצליה", value: "herzliya", nextStepId: "rent_budget" },
          { label: "📍 אזור אחר", value: "other", nextStepId: "rent_budget" },
        ],
      },
      {
        id: "rent_budget",
        messages: ["מה התקציב החודשי שלך?"],
        collectField: "budget",
        options: [
          { label: "עד ₪4,000", value: "4k", nextStepId: "rent_summary" },
          { label: "₪4,000-₪6,000", value: "6k", nextStepId: "rent_summary" },
          { label: "₪6,000-₪9,000", value: "9k", nextStepId: "rent_summary" },
          { label: "₪9,000+", value: "9k+", nextStepId: "rent_summary" },
        ],
      },
      {
        id: "rent_summary",
        messages: ["מעולה! נשמח לשלוח לך רשימת נכסים מתאימים. 📋"],
        isFinal: true,
        options: [
          { label: "📱 קבל רשימה ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חיפוש חדש", nextStepId: "start" },
        ],
      },
      {
        id: "sell",
        messages: ["רוצה למכור נכס? 💰 נשמח לתת לך הערכת שווי חינם!"],
        isFinal: true,
        options: [
          { label: "📱 קבל הערכה ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "human",
        messages: ["נשמח לייעץ לך! 😊 שלח לנו הודעה ב-WhatsApp:"],
        isFinal: true,
        options: [
          { label: "📱 WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חזרה לתפריט", nextStepId: "start" },
        ],
      },
    ],
  },

  ambulance: {
    businessType: "ambulance",
    businessName: "שירותי אמבולנס",
    businessEmoji: "🚑",
    greeting: "שלום! 🚑 שירותי הסעה רפואית ואמבולנס. איך נוכל לעזור?",
    exitIntentMessage: "רגע לפני שאתה יוצא 🙂 רוצה הצעת מחיר להסעה רפואית? או שנחזור אליך?",
    idleReminderMessage: "עדיין כאן? 🚑 אני פה בשבילך, שאל אותי כל שאלה!",
    whatsappNumber: "972501234569",
    steps: [
      {
        id: "start",
        messages: ["שלום! 🚑 שירותי הסעה רפואית ואמבולנס.", "איך נוכל לעזור?"],
        options: [
          { label: "🏥 הסעה רפואית", nextStepId: "medical_type" },
          { label: "🚨 אמבולנס חירום", nextStepId: "emergency" },
          { label: "💰 הצעת מחיר", nextStepId: "quote" },
          { label: "💬 דבר עם מוקדן", nextStepId: "human" },
        ],
      },
      {
        id: "medical_type",
        messages: ["🏥 איזה סוג הסעה אתה צריך?"],
        collectField: "serviceType",
        options: [
          { label: "👨‍⚕️ לבדיקה/טיפול", value: "checkup", nextStepId: "when" },
          { label: "🏨 שחרור מאשפוז", value: "discharge", nextStepId: "when" },
          { label: "♿ הסעת נכה", value: "disabled", nextStepId: "when" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "when",
        messages: ["מתי אתה צריך את ההסעה?"],
        collectField: "when",
        options: [
          { label: "📅 היום", value: "today", nextStepId: "ambulance_summary" },
          { label: "📅 מחר", value: "tomorrow", nextStepId: "ambulance_summary" },
          { label: "📅 השבוע", value: "this_week", nextStepId: "ambulance_summary" },
          { label: "📅 תאריך אחר", value: "other", nextStepId: "ambulance_summary" },
        ],
      },
      {
        id: "emergency",
        messages: ["🚨 במקרה חירום, חייג מיד ל-101!", "אם זה לא מצב חירום, נשמח לעזור:"],
        options: [
          { label: "🏥 הסעה רפואית", nextStepId: "medical_type" },
          { label: "📱 התקשר עכשיו", nextStepId: "whatsapp" },
        ],
      },
      {
        id: "quote",
        messages: ["💰 נשמח לתת לך הצעת מחיר! שלח פרטים ב-WhatsApp ונחזור תוך דקות."],
        isFinal: true,
        options: [
          { label: "📱 שלח פרטים ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "ambulance_summary",
        messages: ["מצוין! 🎉 קיבלנו את הפרטים. נציג שלנו יחזור אליך בהקדם."],
        isFinal: true,
        options: [
          { label: "📱 סיים ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
      {
        id: "human",
        messages: ["אין בעיה! 😊 מוקדן שלנו ישמח לעזור:"],
        isFinal: true,
        options: [
          { label: "📱 WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חזרה", nextStepId: "start" },
        ],
      },
    ],
  },

  cellular: {
    businessType: "cellular",
    businessName: "מוקד מכירות סלולר",
    businessEmoji: "📱",
    greeting: "שלום! 📱 מוקד מכירות סלולר. מה מעניין אותך?",
    exitIntentMessage: "רגע לפני שאתה יוצא 🙂 יש לנו מבצע בלעדי היום! רוצה לשמוע?",
    idleReminderMessage: "עדיין כאן? 📱 אשמח לעזור לך למצוא את החבילה המושלמת!",
    whatsappNumber: "972501234570",
    steps: [
      {
        id: "start",
        messages: ["שלום! 📱 מוקד מכירות סלולר.", "מה מעניין אותך?"],
        options: [
          { label: "📦 חבילות סלולר", nextStepId: "plan_type" },
          { label: "📶 שדרוג מסלול", nextStepId: "upgrade" },
          { label: "📞 מספר חדש / ניוד", nextStepId: "new_number" },
          { label: "💬 דבר עם נציג", nextStepId: "human" },
        ],
      },
      {
        id: "plan_type",
        messages: ["📦 מה חשוב לך בחבילה?"],
        collectField: "priority",
        options: [
          { label: "💰 המחיר הכי זול", value: "cheap", nextStepId: "data_amount" },
          { label: "📶 הכי הרבה גלישה", value: "data", nextStepId: "data_amount" },
          { label: "🌍 כולל חו\"ל", value: "international", nextStepId: "data_amount" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "data_amount",
        messages: ["כמה גלישה אתה צריך בחודש?"],
        collectField: "dataAmount",
        options: [
          { label: "📱 עד 10GB", value: "10gb", nextStepId: "lines" },
          { label: "📱 10-50GB", value: "50gb", nextStepId: "lines" },
          { label: "📱 50-100GB", value: "100gb", nextStepId: "lines" },
          { label: "♾️ אנלימיטד", value: "unlimited", nextStepId: "lines" },
        ],
      },
      {
        id: "lines",
        messages: ["כמה קווים אתה צריך?"],
        collectField: "lines",
        options: [
          { label: "1️⃣ קו אחד", value: "1", nextStepId: "cellular_summary" },
          { label: "2️⃣ שני קווים", value: "2", nextStepId: "cellular_summary" },
          { label: "3️⃣ 3-4 קווים", value: "3-4", nextStepId: "cellular_summary" },
          { label: "5️⃣ 5+ קווים", value: "5+", nextStepId: "cellular_summary" },
        ],
      },
      {
        id: "upgrade",
        messages: ["שדרוג מסלול! 📶 ספר לנו מי הספק הנוכחי שלך:"],
        collectField: "currentProvider",
        options: [
          { label: "פלאפון", value: "pelephone", nextStepId: "cellular_summary" },
          { label: "סלקום", value: "cellcom", nextStepId: "cellular_summary" },
          { label: "פרטנר", value: "partner", nextStepId: "cellular_summary" },
          { label: "אחר", value: "other", nextStepId: "cellular_summary" },
        ],
      },
      {
        id: "new_number",
        messages: ["מספר חדש או ניוד? 📞"],
        collectField: "numberType",
        options: [
          { label: "🆕 מספר חדש", value: "new", nextStepId: "cellular_summary" },
          { label: "🔄 ניוד מספר", value: "port", nextStepId: "cellular_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "cellular_summary",
        messages: ["מעולה! 🎉 מצאנו חבילות שמתאימות לך. נציג שלנו יחזור עם הצעה אישית!"],
        isFinal: true,
        options: [
          { label: "📱 קבל הצעה ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
      {
        id: "human",
        messages: ["נשמח לדבר! 😊 נציג שלנו זמין עכשיו:"],
        isFinal: true,
        options: [
          { label: "📱 WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חזרה לתפריט", nextStepId: "start" },
        ],
      },
    ],
  },
};
