export type BusinessType = "fruits" | "realestate" | "ambulance" | "cellular" | "restaurant" | "beauty" | "gym" | "lawyer" | "dental" | "cleaning" | "garage" | "insurance" | "photographer" | "pets" | "flowers" | "travel" | "fashion" | "headcovers" | "jewelry" | "shoes" | "electronics" | "furniture" | "cosmetics" | "baby" | "hotel" | "general" | "digital-signature-system";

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

  restaurant: {
    businessType: "restaurant",
    businessName: "מסעדה",
    businessEmoji: "🍕",
    greeting: "שלום! 🍕 ברוכים הבאים למסעדה שלנו!",
    exitIntentMessage: "רגע לפני שאתה יוצא 🙂 יש לנו מבצע ארוחה זוגית מיוחדת היום!",
    idleReminderMessage: "עדיין כאן? 🍽️ אשמח לעזור לך להזמין שולחן!",
    whatsappNumber: "972501234571",
    steps: [
      {
        id: "start",
        messages: ["שלום! 🍕 ברוכים הבאים למסעדה.", "איך נוכל לעזור?"],
        options: [
          { label: "📋 הזמנת שולחן", nextStepId: "party_size" },
          { label: "🛵 משלוח / טייקאווי", nextStepId: "delivery_type" },
          { label: "📜 תפריט", nextStepId: "menu" },
          { label: "💬 דבר עם מסעדה", nextStepId: "human" },
        ],
      },
      {
        id: "party_size",
        messages: ["מעולה! כמה סועדים?"],
        collectField: "partySize",
        options: [
          { label: "👫 2 אנשים", value: "2", nextStepId: "reservation_when" },
          { label: "👨‍👩‍👧 3-4 אנשים", value: "3-4", nextStepId: "reservation_when" },
          { label: "👥 5-8 אנשים", value: "5-8", nextStepId: "reservation_when" },
          { label: "🎉 אירוע (8+)", value: "event", nextStepId: "reservation_when" },
        ],
      },
      {
        id: "reservation_when",
        messages: ["מתי תרצו להגיע?"],
        collectField: "when",
        options: [
          { label: "🌙 הערב", value: "tonight", nextStepId: "restaurant_summary" },
          { label: "📅 מחר", value: "tomorrow", nextStepId: "restaurant_summary" },
          { label: "📅 סוף השבוע", value: "weekend", nextStepId: "restaurant_summary" },
          { label: "📅 תאריך אחר", value: "other", nextStepId: "restaurant_summary" },
        ],
      },
      {
        id: "delivery_type",
        messages: ["🛵 משלוח או איסוף עצמי?"],
        collectField: "deliveryType",
        options: [
          { label: "🛵 משלוח עד הבית", value: "delivery", nextStepId: "restaurant_summary" },
          { label: "🏃 איסוף עצמי", value: "pickup", nextStepId: "restaurant_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "menu",
        messages: ["📜 התפריט שלנו:", "• פיצות - החל מ-₪45\n• פסטות - החל מ-₪52\n• סלטים - החל מ-₪38\n• קינוחים - החל מ-₪28"],
        options: [
          { label: "📋 הזמנת שולחן", nextStepId: "party_size" },
          { label: "🛵 הזמנת משלוח", nextStepId: "delivery_type" },
        ],
      },
      {
        id: "restaurant_summary",
        messages: ["מצוין! 🎉 נשמח לאשר את ההזמנה שלך. שלח לנו הודעה ב-WhatsApp!"],
        isFinal: true,
        options: [
          { label: "📱 אשר ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
      {
        id: "human",
        messages: ["נשמח לעזור! 😊"],
        isFinal: true,
        options: [
          { label: "📱 WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חזרה", nextStepId: "start" },
        ],
      },
    ],
  },

  beauty: {
    businessType: "beauty",
    businessName: "מכון יופי וטיפוח",
    businessEmoji: "💅",
    greeting: "שלום! 💅 ברוכים הבאים למכון היופי שלנו!",
    exitIntentMessage: "רגע לפני שאתה יוצא 🙂 מגיע לך פינוק! 20% הנחה על הטיפול הראשון!",
    idleReminderMessage: "עדיין כאן? 💆‍♀️ מגיע לך קצת פינוק, נקבע תור?",
    whatsappNumber: "972501234572",
    steps: [
      {
        id: "start",
        messages: ["שלום! 💅 ברוכים הבאים למכון היופי.", "מה מעניין אותך?"],
        options: [
          { label: "💇‍♀️ תספורת ועיצוב", nextStepId: "hair_type" },
          { label: "💅 מניקור / פדיקור", nextStepId: "nails" },
          { label: "💆‍♀️ טיפולי פנים", nextStepId: "facial" },
          { label: "✨ הסרת שיער", nextStepId: "hair_removal" },
        ],
      },
      {
        id: "hair_type",
        messages: ["💇‍♀️ איזה טיפול שיער?"],
        collectField: "hairType",
        options: [
          { label: "✂️ תספורת", value: "cut", nextStepId: "book_when" },
          { label: "🎨 צביעה", value: "color", nextStepId: "book_when" },
          { label: "💫 החלקה", value: "straighten", nextStepId: "book_when" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "nails",
        messages: ["💅 איזה טיפול ציפורניים?"],
        collectField: "nailType",
        options: [
          { label: "💅 מניקור ג'ל", value: "gel_mani", nextStepId: "book_when" },
          { label: "🦶 פדיקור", value: "pedicure", nextStepId: "book_when" },
          { label: "💎 מניקור + פדיקור", value: "both", nextStepId: "book_when" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "facial",
        messages: ["💆‍♀️ איזה טיפול פנים?"],
        collectField: "facialType",
        options: [
          { label: "🧴 ניקוי עמוק", value: "deep_clean", nextStepId: "book_when" },
          { label: "✨ טיפול אנטי-אייג'ינג", value: "anti_aging", nextStepId: "book_when" },
          { label: "💧 לחות ורענון", value: "moisture", nextStepId: "book_when" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "hair_removal",
        messages: ["✨ איזה אזור?"],
        collectField: "area",
        options: [
          { label: "🦵 רגליים", value: "legs", nextStepId: "book_when" },
          { label: "💪 ידיים", value: "arms", nextStepId: "book_when" },
          { label: "😊 פנים", value: "face", nextStepId: "book_when" },
          { label: "📦 חבילה מלאה", value: "full", nextStepId: "book_when" },
        ],
      },
      {
        id: "book_when",
        messages: ["מתי נוח לך?"],
        collectField: "when",
        options: [
          { label: "📅 היום", value: "today", nextStepId: "beauty_summary" },
          { label: "📅 מחר", value: "tomorrow", nextStepId: "beauty_summary" },
          { label: "📅 השבוע", value: "this_week", nextStepId: "beauty_summary" },
          { label: "📅 שבוע הבא", value: "next_week", nextStepId: "beauty_summary" },
        ],
      },
      {
        id: "beauty_summary",
        messages: ["מושלם! 🎉 נקבע לך תור. שלחי הודעה ב-WhatsApp לאישור!"],
        isFinal: true,
        options: [
          { label: "📱 אשר ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  gym: {
    businessType: "gym",
    businessName: "חדר כושר",
    businessEmoji: "💪",
    greeting: "שלום! 💪 ברוכים הבאים לחדר הכושר!",
    exitIntentMessage: "רגע! 🙂 מגיע לך אימון ניסיון חינם! רוצה לנצל?",
    idleReminderMessage: "עדיין כאן? 🏋️ רוצה לשמוע על המנויים שלנו?",
    whatsappNumber: "972501234573",
    steps: [
      {
        id: "start",
        messages: ["שלום! 💪 ברוכים הבאים לחדר הכושר.", "מה מעניין אותך?"],
        options: [
          { label: "🏋️ מנויים", nextStepId: "membership" },
          { label: "🧘 חוגים", nextStepId: "classes" },
          { label: "👨‍🏫 מאמן אישי", nextStepId: "trainer" },
          { label: "🎁 אימון ניסיון חינם", nextStepId: "trial" },
        ],
      },
      {
        id: "membership",
        messages: ["🏋️ המנויים שלנו:"],
        collectField: "plan",
        options: [
          { label: "💎 שנתי - ₪149/חודש", value: "yearly", nextStepId: "gym_summary" },
          { label: "⭐ חצי שנתי - ₪189/חודש", value: "half", nextStepId: "gym_summary" },
          { label: "🔥 חודשי - ₪249/חודש", value: "monthly", nextStepId: "gym_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "classes",
        messages: ["🧘 החוגים שלנו:", "• יוגה\n• פילאטיס\n• ספינינג\n• קרוספיט\n• זומבה\n• TRX"],
        options: [
          { label: "🏋️ רוצה מנוי", nextStepId: "membership" },
          { label: "🎁 אימון ניסיון", nextStepId: "trial" },
        ],
      },
      {
        id: "trainer",
        messages: ["👨‍🏫 מאמן אישי – תוכנית מותאמת אישית!", "• 1 פעם בשבוע - ₪400/חודש\n• 2 פעמים בשבוע - ₪700/חודש\n• 3 פעמים בשבוע - ₪950/חודש"],
        options: [
          { label: "📱 קבע פגישת היכרות", nextStepId: "gym_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "trial",
        messages: ["🎁 מעולה! אימון ניסיון חינם מחכה לך! תאם מועד ב-WhatsApp."],
        isFinal: true,
        options: [
          { label: "📱 תאם אימון ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "gym_summary",
        messages: ["מצוין! 🎉 נשמח לצרף אותך! שלח הודעה ב-WhatsApp להרשמה."],
        isFinal: true,
        options: [
          { label: "📱 הרשם ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  lawyer: {
    businessType: "lawyer",
    businessName: "משרד עורכי דין",
    businessEmoji: "⚖️",
    greeting: "שלום! ⚖️ משרד עורכי דין. איך נוכל לסייע?",
    exitIntentMessage: "רגע לפני שאתה יוצא 🙂 ייעוץ ראשוני חינם ללא התחייבות!",
    idleReminderMessage: "עדיין כאן? ⚖️ ייעוץ ראשוני חינם – נשמח לעזור!",
    whatsappNumber: "972501234574",
    steps: [
      {
        id: "start",
        messages: ["שלום! ⚖️ משרד עורכי דין.", "באיזה תחום אתה צריך עזרה?"],
        options: [
          { label: "🏠 נדל\"ן ומקרקעין", nextStepId: "case_details" },
          { label: "👨‍👩‍👧 דיני משפחה", nextStepId: "case_details" },
          { label: "💼 דיני עבודה", nextStepId: "case_details" },
          { label: "🚗 תאונות ונזיקין", nextStepId: "case_details" },
        ],
      },
      {
        id: "case_details",
        messages: ["מה הדחיפות?"],
        collectField: "urgency",
        options: [
          { label: "🔴 דחוף מאוד", value: "urgent", nextStepId: "lawyer_summary" },
          { label: "🟡 תוך שבוע", value: "week", nextStepId: "lawyer_summary" },
          { label: "🟢 ייעוץ כללי", value: "general", nextStepId: "lawyer_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "lawyer_summary",
        messages: ["מצוין! ⚖️ ייעוץ ראשוני חינם ללא התחייבות. שלח פרטים ונחזור אליך!"],
        isFinal: true,
        options: [
          { label: "📱 ייעוץ חינם ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  dental: {
    businessType: "dental",
    businessName: "מרפאת שיניים",
    businessEmoji: "🦷",
    greeting: "שלום! 🦷 ברוכים הבאים למרפאת השיניים!",
    exitIntentMessage: "רגע! 🙂 בדיקת שיניים ראשונה ב-₪99 בלבד!",
    idleReminderMessage: "עדיין כאן? 🦷 נשמח לקבוע לך תור מהיר!",
    whatsappNumber: "972501234575",
    steps: [
      {
        id: "start",
        messages: ["שלום! 🦷 מרפאת השיניים שלנו.", "מה מעניין אותך?"],
        options: [
          { label: "🔍 בדיקה תקופתית", nextStepId: "when" },
          { label: "😁 הלבנת שיניים", nextStepId: "whitening" },
          { label: "🦷 השתלות", nextStepId: "implants" },
          { label: "😣 כאב דחוף", nextStepId: "urgent" },
        ],
      },
      {
        id: "whitening",
        messages: ["😁 הלבנת שיניים!", "• הלבנה במרפאה - ₪899\n• ערכה ביתית - ₪499\n• חבילה משולבת - ₪1,199"],
        collectField: "treatment",
        options: [
          { label: "✨ רוצה לקבוע", nextStepId: "when" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "implants",
        messages: ["🦷 השתלות שיניים – ייעוץ ראשוני חינם!", "טכנולוגיה מתקדמת, תוצאות מושלמות."],
        options: [
          { label: "📱 ייעוץ חינם", nextStepId: "clinic_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "urgent",
        messages: ["😣 כאב דחוף? אנחנו כאן בשבילך!", "יש לנו תורים דחופים היום."],
        options: [
          { label: "📱 קבע תור דחוף", nextStepId: "clinic_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "when",
        messages: ["מתי נוח לך?"],
        collectField: "when",
        options: [
          { label: "📅 היום", value: "today", nextStepId: "clinic_summary" },
          { label: "📅 מחר", value: "tomorrow", nextStepId: "clinic_summary" },
          { label: "📅 השבוע", value: "this_week", nextStepId: "clinic_summary" },
          { label: "📅 שבוע הבא", value: "next_week", nextStepId: "clinic_summary" },
        ],
      },
      {
        id: "clinic_summary",
        messages: ["מצוין! 🎉 נשמח לקבוע לך תור. שלח הודעה ב-WhatsApp!"],
        isFinal: true,
        options: [
          { label: "📱 קבע תור ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  cleaning: {
    businessType: "cleaning",
    businessName: "שירותי ניקיון",
    businessEmoji: "🧹",
    greeting: "שלום! 🧹 שירותי ניקיון מקצועיים!",
    exitIntentMessage: "רגע! 🙂 הצעת מחיר חינם + 10% הנחה להזמנה ראשונה!",
    idleReminderMessage: "עדיין כאן? 🧹 נשמח לתת לך הצעת מחיר חינם!",
    whatsappNumber: "972501234576",
    steps: [
      {
        id: "start",
        messages: ["שלום! 🧹 שירותי ניקיון מקצועיים.", "איזה שירות מעניין אותך?"],
        options: [
          { label: "🏠 ניקיון דירה", nextStepId: "apt_size" },
          { label: "🏢 ניקיון משרדים", nextStepId: "office" },
          { label: "🧽 ניקיון אחרי שיפוץ", nextStepId: "renovation" },
          { label: "✨ ניקוי ספות / שטיחים", nextStepId: "upholstery" },
        ],
      },
      {
        id: "apt_size",
        messages: ["🏠 כמה חדרים בדירה?"],
        collectField: "rooms",
        options: [
          { label: "2-3 חדרים", value: "2-3", nextStepId: "frequency" },
          { label: "4 חדרים", value: "4", nextStepId: "frequency" },
          { label: "5+ חדרים", value: "5+", nextStepId: "frequency" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "frequency",
        messages: ["כמה פעמים בשבוע/חודש?"],
        collectField: "frequency",
        options: [
          { label: "📅 חד פעמי", value: "once", nextStepId: "cleaning_summary" },
          { label: "📅 פעם בשבוע", value: "weekly", nextStepId: "cleaning_summary" },
          { label: "📅 פעמיים בשבוע", value: "twice", nextStepId: "cleaning_summary" },
          { label: "📅 פעם בחודש", value: "monthly", nextStepId: "cleaning_summary" },
        ],
      },
      {
        id: "office",
        messages: ["🏢 ניקיון משרדים – מנוי חודשי או חד פעמי!"],
        options: [
          { label: "📱 קבל הצעת מחיר", nextStepId: "cleaning_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "renovation",
        messages: ["🧽 ניקיון אחרי שיפוץ – נשאיר את הבית נוצץ!"],
        options: [
          { label: "📱 קבל הצעת מחיר", nextStepId: "cleaning_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "upholstery",
        messages: ["✨ ניקוי ספות ושטיחים מקצועי!", "• ספה 2 מושבים - ₪150\n• ספה 3 מושבים - ₪200\n• שטיח - ₪80-₪150"],
        options: [
          { label: "📱 הזמן עכשיו", nextStepId: "cleaning_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "cleaning_summary",
        messages: ["מצוין! 🎉 נשלח הצעת מחיר מיד. שלח פרטים ב-WhatsApp!"],
        isFinal: true,
        options: [
          { label: "📱 קבל הצעה ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  garage: {
    businessType: "garage",
    businessName: "מוסך ורכב",
    businessEmoji: "🔧",
    greeting: "שלום! 🔧 מוסך מקצועי. איך נעזור?",
    exitIntentMessage: "רגע! 🙂 בדיקת רכב חינם בהזמנת טיפול!",
    idleReminderMessage: "עדיין כאן? 🚗 נשמח לעזור עם הרכב שלך!",
    whatsappNumber: "972501234577",
    steps: [
      {
        id: "start",
        messages: ["שלום! 🔧 מוסך מקצועי.", "מה אתה צריך?"],
        options: [
          { label: "🛢️ טיפול תקופתי", nextStepId: "service_type" },
          { label: "🔧 תיקון תקלה", nextStepId: "repair" },
          { label: "🔍 בדיקת רכב לפני קנייה", nextStepId: "pre_purchase" },
          { label: "🚗 טסט שנתי", nextStepId: "test" },
        ],
      },
      {
        id: "service_type",
        messages: ["🛢️ איזה טיפול?"],
        collectField: "serviceType",
        options: [
          { label: "🛢️ החלפת שמן", value: "oil", nextStepId: "car_type" },
          { label: "🔧 טיפול 10,000", value: "10k", nextStepId: "car_type" },
          { label: "🔧 טיפול 20,000", value: "20k", nextStepId: "car_type" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "car_type",
        messages: ["מה סוג הרכב?"],
        collectField: "carType",
        options: [
          { label: "🚗 קטן (i20, יאריס)", value: "small", nextStepId: "garage_summary" },
          { label: "🚙 בינוני (קורולה, סיוויק)", value: "medium", nextStepId: "garage_summary" },
          { label: "🚙 SUV / ג'יפ", value: "suv", nextStepId: "garage_summary" },
          { label: "🏎️ יוקרה / ספורט", value: "luxury", nextStepId: "garage_summary" },
        ],
      },
      {
        id: "repair",
        messages: ["🔧 מה התקלה?"],
        collectField: "issue",
        options: [
          { label: "🔊 רעשים מוזרים", value: "noise", nextStepId: "garage_summary" },
          { label: "⚡ בעיית חשמל", value: "electric", nextStepId: "garage_summary" },
          { label: "❄️ מיזוג / חימום", value: "ac", nextStepId: "garage_summary" },
          { label: "🔴 נורה דולקת", value: "warning", nextStepId: "garage_summary" },
        ],
      },
      {
        id: "pre_purchase",
        messages: ["🔍 בדיקת רכב לפני קנייה – ₪350!", "בדיקה מקיפה + דוח מפורט."],
        options: [
          { label: "📱 קבע בדיקה", nextStepId: "garage_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "test",
        messages: ["🚗 טסט שנתי – ₪199!", "כולל טיפול לפני טסט."],
        options: [
          { label: "📱 קבע תור", nextStepId: "garage_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "garage_summary",
        messages: ["מצוין! 🎉 נשמח לטפל ברכב שלך. שלח פרטים ב-WhatsApp!"],
        isFinal: true,
        options: [
          { label: "📱 קבע תור ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  insurance: {
    businessType: "insurance",
    businessName: "סוכנות ביטוח",
    businessEmoji: "🛡️",
    greeting: "שלום! 🛡️ סוכנות ביטוח. נשמח לעזור!",
    exitIntentMessage: "רגע! 🙂 בדיקת ביטוח חינם – אולי אתה משלם יותר מדי!",
    idleReminderMessage: "עדיין כאן? 🛡️ רוצה לבדוק אם אתה משלם יותר מדי על ביטוח?",
    whatsappNumber: "972501234578",
    steps: [
      {
        id: "start",
        messages: ["שלום! 🛡️ סוכנות ביטוח.", "איזה ביטוח מעניין אותך?"],
        options: [
          { label: "🚗 ביטוח רכב", nextStepId: "car_insurance" },
          { label: "🏠 ביטוח דירה", nextStepId: "home_insurance" },
          { label: "❤️ ביטוח בריאות", nextStepId: "health" },
          { label: "💼 ביטוח עסק", nextStepId: "business" },
        ],
      },
      {
        id: "car_insurance",
        messages: ["🚗 ביטוח רכב – מה אתה מחפש?"],
        collectField: "carInsType",
        options: [
          { label: "🔒 מקיף", value: "comprehensive", nextStepId: "insurance_summary" },
          { label: "📋 צד ג'", value: "third_party", nextStepId: "insurance_summary" },
          { label: "💰 השוואת מחירים", value: "compare", nextStepId: "insurance_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "home_insurance",
        messages: ["🏠 ביטוח דירה – מבנה ותכולה!"],
        options: [
          { label: "📱 קבל הצעה", nextStepId: "insurance_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "health",
        messages: ["❤️ ביטוח בריאות – הגנה מלאה!"],
        options: [
          { label: "📱 ייעוץ חינם", nextStepId: "insurance_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "business",
        messages: ["💼 ביטוח עסקי – הגנה על העסק שלך!"],
        options: [
          { label: "📱 קבל הצעה", nextStepId: "insurance_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "insurance_summary",
        messages: ["מצוין! 🎉 נשלח לך הצעה מותאמת. שלח פרטים ב-WhatsApp!"],
        isFinal: true,
        options: [
          { label: "📱 קבל הצעה ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  photographer: {
    businessType: "photographer",
    businessName: "צלם מקצועי",
    businessEmoji: "📸",
    greeting: "שלום! 📸 צילום מקצועי לכל אירוע!",
    exitIntentMessage: "רגע! 🙂 10% הנחה על הזמנה היום!",
    idleReminderMessage: "עדיין כאן? 📸 נשמח להציע לך חבילת צילום!",
    whatsappNumber: "972501234579",
    steps: [
      {
        id: "start",
        messages: ["שלום! 📸 צילום מקצועי.", "מה מעניין אותך?"],
        options: [
          { label: "💒 חתונה / אירוע", nextStepId: "event_type" },
          { label: "👶 צילומי משפחה", nextStepId: "family" },
          { label: "💼 צילום עסקי", nextStepId: "business_photo" },
          { label: "📱 צילום מוצרים", nextStepId: "products" },
        ],
      },
      {
        id: "event_type",
        messages: ["💒 איזה אירוע?"],
        collectField: "eventType",
        options: [
          { label: "💍 חתונה", value: "wedding", nextStepId: "photo_summary" },
          { label: "🎂 בר/בת מצווה", value: "bar_mitzvah", nextStepId: "photo_summary" },
          { label: "🎉 יום הולדת", value: "birthday", nextStepId: "photo_summary" },
          { label: "🏢 אירוע חברה", value: "corporate", nextStepId: "photo_summary" },
        ],
      },
      {
        id: "family",
        messages: ["👶 צילומי משפחה!", "• סטודיו - ₪500\n• חוץ - ₪700\n• ניובורן - ₪800"],
        options: [
          { label: "📱 הזמן צילום", nextStepId: "photo_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "business_photo",
        messages: ["💼 צילום עסקי – תדמית, פרופיל, לינקדאין!"],
        options: [
          { label: "📱 קבל הצעה", nextStepId: "photo_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "products",
        messages: ["📱 צילום מוצרים – לאתר, אינסטגרם, אמזון!"],
        options: [
          { label: "📱 קבל הצעה", nextStepId: "photo_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "photo_summary",
        messages: ["מצוין! 📸 נשמח לשלוח תיק עבודות ולתאם. שלח הודעה ב-WhatsApp!"],
        isFinal: true,
        options: [
          { label: "📱 שלח ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  pets: {
    businessType: "pets",
    businessName: "חנות חיות מחמד",
    businessEmoji: "🐾",
    greeting: "שלום! 🐾 חנות חיות מחמד!",
    exitIntentMessage: "רגע! 🙂 10% הנחה על הזמנה ראשונה של מזון!",
    idleReminderMessage: "עדיין כאן? 🐾 אשמח לעזור לך למצוא מה שצריך!",
    whatsappNumber: "972501234580",
    steps: [
      {
        id: "start",
        messages: ["שלום! 🐾 חנות חיות מחמד.", "מה אתה מחפש?"],
        options: [
          { label: "🐕 כלבים", nextStepId: "dogs" },
          { label: "🐈 חתולים", nextStepId: "cats" },
          { label: "🏥 וטרינר", nextStepId: "vet" },
          { label: "✂️ גרומר", nextStepId: "groomer" },
        ],
      },
      {
        id: "dogs",
        messages: ["🐕 מה אתה צריך לכלב?"],
        collectField: "product",
        options: [
          { label: "🍖 מזון", value: "food", nextStepId: "pets_summary" },
          { label: "🧸 צעצועים", value: "toys", nextStepId: "pets_summary" },
          { label: "🛏️ מיטות ואביזרים", value: "accessories", nextStepId: "pets_summary" },
          { label: "💊 תוספים ובריאות", value: "health", nextStepId: "pets_summary" },
        ],
      },
      {
        id: "cats",
        messages: ["🐈 מה אתה צריך לחתול?"],
        collectField: "product",
        options: [
          { label: "🍖 מזון", value: "food", nextStepId: "pets_summary" },
          { label: "🧸 צעצועים", value: "toys", nextStepId: "pets_summary" },
          { label: "🪣 חול וארגזים", value: "litter", nextStepId: "pets_summary" },
          { label: "🛏️ אביזרים", value: "accessories", nextStepId: "pets_summary" },
        ],
      },
      {
        id: "vet",
        messages: ["🏥 שירותי וטרינר – קביעת תור!"],
        options: [
          { label: "📱 קבע תור", nextStepId: "pets_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "groomer",
        messages: ["✂️ גרומר מקצועי – רחצה, תספורת, ציפורניים!"],
        options: [
          { label: "📱 קבע תור", nextStepId: "pets_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "pets_summary",
        messages: ["מצוין! 🎉 נשמח לעזור. שלח הודעה ב-WhatsApp!"],
        isFinal: true,
        options: [
          { label: "📱 WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  flowers: {
    businessType: "flowers",
    businessName: "חנות פרחים",
    businessEmoji: "💐",
    greeting: "שלום! 💐 חנות פרחים!",
    exitIntentMessage: "רגע! 🙂 זר פרחים + משלוח חינם היום!",
    idleReminderMessage: "עדיין כאן? 🌹 נשמח לעזור לך לבחור זר מושלם!",
    whatsappNumber: "972501234581",
    steps: [
      {
        id: "start",
        messages: ["שלום! 💐 חנות הפרחים שלנו.", "מה ההזדמנות?"],
        options: [
          { label: "🎂 יום הולדת", nextStepId: "bouquet_size" },
          { label: "❤️ רומנטי", nextStepId: "bouquet_size" },
          { label: "🙏 ניחום / איחולים", nextStepId: "bouquet_size" },
          { label: "🏠 סידור לבית / משרד", nextStepId: "bouquet_size" },
        ],
      },
      {
        id: "bouquet_size",
        messages: ["💐 איזה גודל זר?"],
        collectField: "size",
        options: [
          { label: "🌸 קטן - ₪89", value: "small", nextStepId: "delivery_flowers" },
          { label: "🌺 בינוני - ₪149", value: "medium", nextStepId: "delivery_flowers" },
          { label: "🌹 גדול - ₪219", value: "large", nextStepId: "delivery_flowers" },
          { label: "👑 פרימיום - ₪349", value: "premium", nextStepId: "delivery_flowers" },
        ],
      },
      {
        id: "delivery_flowers",
        messages: ["🚚 איסוף או משלוח?"],
        collectField: "delivery",
        options: [
          { label: "🚚 משלוח (₪30)", value: "delivery", nextStepId: "flowers_summary" },
          { label: "🏃 איסוף עצמי", value: "pickup", nextStepId: "flowers_summary" },
          { label: "⬅️ חזרה", nextStepId: "bouquet_size" },
        ],
      },
      {
        id: "flowers_summary",
        messages: ["מצוין! 💐 הזר יהיה מושלם! שלח פרטים ב-WhatsApp."],
        isFinal: true,
        options: [
          { label: "📱 הזמן ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  travel: {
    businessType: "travel",
    businessName: "סוכנות נסיעות",
    businessEmoji: "✈️",
    greeting: "שלום! ✈️ סוכנות נסיעות!",
    exitIntentMessage: "רגע! 🙂 יש לנו דילים חמים שמסתיימים היום!",
    idleReminderMessage: "עדיין כאן? ✈️ רוצה לשמוע על דילים חמים?",
    whatsappNumber: "972501234582",
    steps: [
      {
        id: "start",
        messages: ["שלום! ✈️ סוכנות נסיעות.", "מה אתה מחפש?"],
        options: [
          { label: "🏖️ חופשה בחו\"ל", nextStepId: "destination" },
          { label: "🏨 מלונות בארץ", nextStepId: "local_hotel" },
          { label: "🔥 דילים חמים", nextStepId: "deals" },
          { label: "💼 נסיעת עסקים", nextStepId: "business_travel" },
        ],
      },
      {
        id: "destination",
        messages: ["🏖️ לאן תרצו לטוס?"],
        collectField: "destination",
        options: [
          { label: "🇬🇷 יוון", value: "greece", nextStepId: "travel_when" },
          { label: "🇮🇹 איטליה", value: "italy", nextStepId: "travel_when" },
          { label: "🇹🇷 טורקיה", value: "turkey", nextStepId: "travel_when" },
          { label: "🌍 יעד אחר", value: "other", nextStepId: "travel_when" },
        ],
      },
      {
        id: "travel_when",
        messages: ["מתי תרצו לנסוע?"],
        collectField: "when",
        options: [
          { label: "📅 החודש", value: "this_month", nextStepId: "travelers" },
          { label: "📅 חודש הבא", value: "next_month", nextStepId: "travelers" },
          { label: "📅 עוד 2-3 חודשים", value: "2-3_months", nextStepId: "travelers" },
          { label: "📅 גמיש", value: "flexible", nextStepId: "travelers" },
        ],
      },
      {
        id: "travelers",
        messages: ["כמה נוסעים?"],
        collectField: "travelers",
        options: [
          { label: "👤 יחיד", value: "1", nextStepId: "travel_summary" },
          { label: "👫 זוג", value: "2", nextStepId: "travel_summary" },
          { label: "👨‍👩‍👧 משפחה", value: "family", nextStepId: "travel_summary" },
          { label: "👥 קבוצה", value: "group", nextStepId: "travel_summary" },
        ],
      },
      {
        id: "local_hotel",
        messages: ["🏨 מלונות בארץ – אילת, ים המלח, צפון!"],
        options: [
          { label: "📱 קבל הצעות", nextStepId: "travel_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "deals",
        messages: ["🔥 הדילים החמים שלנו:", "• יוון 4 לילות - $399\n• טורקיה אול אינקלוסיב - $549\n• לונדון 3 לילות - $699"],
        options: [
          { label: "📱 תפוס דיל!", nextStepId: "travel_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "business_travel",
        messages: ["💼 נסיעת עסקים – טיסות, מלון, העברות!"],
        options: [
          { label: "📱 קבל הצעה", nextStepId: "travel_summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "travel_summary",
        messages: ["מצוין! ✈️ נשמח לשלוח הצעות מותאמות. שלח הודעה ב-WhatsApp!"],
        isFinal: true,
        options: [
          { label: "📱 קבל הצעה ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  fashion: {
    businessType: "fashion",
    businessName: "בוטיק אופנה",
    businessEmoji: "👗",
    greeting: "שלום! 👗 ברוכים הבאים לבוטיק שלנו!",
    exitIntentMessage: "רגע! 🔥 יש לנו מבצע 1+1 על פריטים נבחרים – רוצה לשמוע?",
    idleReminderMessage: "עדיין כאן? 👗 אשמח לעזור לך למצוא את הלוק המושלם!",
    whatsappNumber: "972501234567",
    steps: [
      { id: "start", messages: ["שלום! 👗 ברוכים הבאים לבוטיק האופנה שלנו!", "מה את/ה מחפש/ת?"], options: [
        { label: "👚 שמלות", nextStepId: "category", value: "שמלות" },
        { label: "👖 מכנסיים", nextStepId: "category", value: "מכנסיים" },
        { label: "🔥 מבצעים", nextStepId: "deals" },
        { label: "💬 דבר/י עם סטייליסטית", nextStepId: "summary" },
      ], collectField: "קטגוריה" },
      { id: "category", messages: ["בחירה מעולה! 😍 לאיזה אירוע?"], options: [
        { label: "🎉 אירוע", nextStepId: "size", value: "אירוע" },
        { label: "☀️ יומיומי", nextStepId: "size", value: "יומיומי" },
        { label: "💼 עבודה", nextStepId: "size", value: "עבודה" },
      ], collectField: "סגנון" },
      { id: "deals", messages: ["🔥 המבצעים החמים שלנו:", "• 1+1 על חולצות\n• 30% הנחה על שמלות\n• משלוח חינם מעל ₪200"], options: [
        { label: "🛍️ אני רוצה!", nextStepId: "size" },
        { label: "🔄 חזרה", nextStepId: "start" },
      ]},
      { id: "size", messages: ["מה המידה שלך?"], options: [
        { label: "S", nextStepId: "summary", value: "S" },
        { label: "M", nextStepId: "summary", value: "M" },
        { label: "L", nextStepId: "summary", value: "L" },
        { label: "XL", nextStepId: "summary", value: "XL" },
      ], collectField: "מידה" },
      { id: "summary", messages: ["מעולה! 🎉 נשלח לך את ההצעות הכי שוות ב-WhatsApp!"], isFinal: true, options: [
        { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
        { label: "🔄 התחל מחדש", nextStepId: "start" },
      ]},
    ],
  },

  headcovers: {
    businessType: "headcovers",
    businessName: "כיסויי ראש & מטפחות",
    businessEmoji: "🧕",
    greeting: "שלום! 🧕 ברוכה הבאה לעולם כיסויי הראש שלנו!",
    exitIntentMessage: "חכי רגע! 💝 יש לנו קולקציה חדשה – רוצה לראות?",
    idleReminderMessage: "עדיין כאן? 🧕 אשמח לעזור לך למצוא את הכיסוי המושלם!",
    whatsappNumber: "972501234567",
    steps: [
      { id: "start", messages: ["שלום וברוכה הבאה! 🧕✨", "מה את מחפשת?"], options: [
        { label: "🎀 מטפחות", nextStepId: "style", value: "מטפחות" },
        { label: "👒 כובעים", nextStepId: "style", value: "כובעים" },
        { label: "🌸 טורבנים", nextStepId: "style", value: "טורבנים" },
        { label: "💫 סרטים ואביזרים", nextStepId: "style", value: "אביזרים" },
      ], collectField: "סוג" },
      { id: "style", messages: ["בחירה יפה! לאיזה אירוע?"], options: [
        { label: "🎉 שמחה/חתונה", nextStepId: "color", value: "אירוע" },
        { label: "☀️ יומיומי", nextStepId: "color", value: "יומיומי" },
        { label: "🕯️ שבת/חג", nextStepId: "color", value: "שבת" },
      ], collectField: "אירוע" },
      { id: "color", messages: ["איזה צבע את מעדיפה?"], options: [
        { label: "⚫ כהים", nextStepId: "summary", value: "כהים" },
        { label: "🤍 בהירים", nextStepId: "summary", value: "בהירים" },
        { label: "🌈 צבעוניים", nextStepId: "summary", value: "צבעוניים" },
      ], collectField: "צבע" },
      { id: "summary", messages: ["מושלם! 💝 נשלח לך תמונות והצעות ב-WhatsApp!"], isFinal: true, options: [
        { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
        { label: "🔄 התחל מחדש", nextStepId: "start" },
      ]},
    ],
  },

  jewelry: {
    businessType: "jewelry",
    businessName: "תכשיטים & יהלומים",
    businessEmoji: "💎",
    greeting: "שלום! 💎 ברוכים הבאים לעולם התכשיטים שלנו!",
    exitIntentMessage: "רגע לפני שעוזבים! 💍 יש מבצע מיוחד על טבעות – רוצה לשמוע?",
    idleReminderMessage: "עדיין כאן? 💎 אשמח לעזור לך למצוא את התכשיט המושלם!",
    whatsappNumber: "972501234567",
    steps: [
      { id: "start", messages: ["שלום! 💎 ברוכים הבאים!", "מה מעניין אותך?"], options: [
        { label: "💍 טבעות", nextStepId: "occasion", value: "טבעות" },
        { label: "📿 שרשראות", nextStepId: "occasion", value: "שרשראות" },
        { label: "✨ עגילים", nextStepId: "occasion", value: "עגילים" },
        { label: "⌚ צמידים", nextStepId: "occasion", value: "צמידים" },
      ], collectField: "סוג" },
      { id: "occasion", messages: ["מעולה! לאיזה אירוע?"], options: [
        { label: "💒 אירוסין/חתונה", nextStepId: "budget", value: "אירוסין" },
        { label: "🎁 מתנה", nextStepId: "budget", value: "מתנה" },
        { label: "🌟 לעצמי", nextStepId: "budget", value: "לעצמי" },
      ], collectField: "אירוע" },
      { id: "budget", messages: ["מה טווח התקציב?"], options: [
        { label: "עד ₪500", nextStepId: "summary", value: "עד 500" },
        { label: "₪500-2000", nextStepId: "summary", value: "500-2000" },
        { label: "₪2000+", nextStepId: "summary", value: "2000+" },
      ], collectField: "תקציב" },
      { id: "summary", messages: ["מעולה! 💍 נשלח הצעות מותאמות ב-WhatsApp!"], isFinal: true, options: [
        { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
        { label: "🔄 התחל מחדש", nextStepId: "start" },
      ]},
    ],
  },

  shoes: {
    businessType: "shoes",
    businessName: "חנות נעליים",
    businessEmoji: "👟",
    greeting: "שלום! 👟 ברוכים הבאים לחנות הנעליים!",
    exitIntentMessage: "חכה רגע! 👠 יש משלוח חינם היום בלבד – רוצה לנצל?",
    idleReminderMessage: "עדיין כאן? 👟 אשמח לעזור לך למצוא את הנעליים המושלמות!",
    whatsappNumber: "972501234567",
    steps: [
      { id: "start", messages: ["שלום! 👟 מה מעניין אותך?"], options: [
        { label: "👠 נשים", nextStepId: "type", value: "נשים" },
        { label: "👞 גברים", nextStepId: "type", value: "גברים" },
        { label: "👶 ילדים", nextStepId: "type", value: "ילדים" },
        { label: "🔥 מבצעים", nextStepId: "deals" },
      ], collectField: "קטגוריה" },
      { id: "type", messages: ["איזה סוג נעליים?"], options: [
        { label: "👟 ספורט", nextStepId: "size", value: "ספורט" },
        { label: "👠 אלגנט", nextStepId: "size", value: "אלגנט" },
        { label: "🥾 מגפיים", nextStepId: "size", value: "מגפיים" },
        { label: "🩴 קז׳ואל", nextStepId: "size", value: "קז׳ואל" },
      ], collectField: "סוג" },
      { id: "deals", messages: ["🔥 מבצעים חמים:", "• משלוח חינם היום!\n• 20% הנחה על זוג שני\n• מבצעי סוף עונה"], options: [
        { label: "🛍️ רוצה!", nextStepId: "size" },
        { label: "🔄 חזרה", nextStepId: "start" },
      ]},
      { id: "size", messages: ["מה המידה?"], options: [
        { label: "36-38", nextStepId: "summary", value: "36-38" },
        { label: "39-41", nextStepId: "summary", value: "39-41" },
        { label: "42-44", nextStepId: "summary", value: "42-44" },
        { label: "45+", nextStepId: "summary", value: "45+" },
      ], collectField: "מידה" },
      { id: "summary", messages: ["מעולה! 👟 נשלח לך הצעות מותאמות!"], isFinal: true, options: [
        { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
        { label: "🔄 התחל מחדש", nextStepId: "start" },
      ]},
    ],
  },

  electronics: {
    businessType: "electronics",
    businessName: "אלקטרוניקה & גאדג׳טים",
    businessEmoji: "🖥️",
    greeting: "שלום! 🖥️ ברוכים הבאים לחנות האלקטרוניקה!",
    exitIntentMessage: "רגע! 🎧 יש לנו דיל בלעדי היום – רוצה לשמוע?",
    idleReminderMessage: "עדיין כאן? 🖥️ אשמח לייעץ לך!",
    whatsappNumber: "972501234567",
    steps: [
      { id: "start", messages: ["שלום! 🖥️ מה מעניין אותך?"], options: [
        { label: "📱 סמארטפונים", nextStepId: "budget", value: "סמארטפונים" },
        { label: "💻 מחשבים", nextStepId: "budget", value: "מחשבים" },
        { label: "🎧 אוזניות & רמקולים", nextStepId: "budget", value: "אוזניות" },
        { label: "📺 מסכים & TV", nextStepId: "budget", value: "מסכים" },
      ], collectField: "קטגוריה" },
      { id: "budget", messages: ["מה טווח התקציב?"], options: [
        { label: "עד ₪500", nextStepId: "summary", value: "עד 500" },
        { label: "₪500-2000", nextStepId: "summary", value: "500-2000" },
        { label: "₪2000-5000", nextStepId: "summary", value: "2000-5000" },
        { label: "₪5000+", nextStepId: "summary", value: "5000+" },
      ], collectField: "תקציב" },
      { id: "summary", messages: ["מעולה! 🎉 נשלח המלצות מותאמות ב-WhatsApp!"], isFinal: true, options: [
        { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
        { label: "🔄 התחל מחדש", nextStepId: "start" },
      ]},
    ],
  },

  furniture: {
    businessType: "furniture",
    businessName: "רהיטים & עיצוב הבית",
    businessEmoji: "🛋️",
    greeting: "שלום! 🛋️ ברוכים הבאים לחנות הרהיטים!",
    exitIntentMessage: "רגע! 🏠 יש לנו מבצע משלוח + הרכבה חינם – רוצה לשמוע?",
    idleReminderMessage: "עדיין כאן? 🛋️ אשמח לעזור לך לעצב את הבית!",
    whatsappNumber: "972501234567",
    steps: [
      { id: "start", messages: ["שלום! 🛋️ מה מעניין אותך?"], options: [
        { label: "🛋️ סלון", nextStepId: "style", value: "סלון" },
        { label: "🛏️ חדר שינה", nextStepId: "style", value: "חדר שינה" },
        { label: "🍽️ פינת אוכל", nextStepId: "style", value: "פינת אוכל" },
        { label: "📚 משרד ביתי", nextStepId: "style", value: "משרד" },
      ], collectField: "חדר" },
      { id: "style", messages: ["איזה סגנון מעניין אותך?"], options: [
        { label: "🤍 מודרני", nextStepId: "summary", value: "מודרני" },
        { label: "🪵 כפרי", nextStepId: "summary", value: "כפרי" },
        { label: "✨ יוקרתי", nextStepId: "summary", value: "יוקרתי" },
        { label: "🎨 סקנדינבי", nextStepId: "summary", value: "סקנדינבי" },
      ], collectField: "סגנון" },
      { id: "summary", messages: ["מעולה! 🏠 נשלח לך קטלוג מותאם ב-WhatsApp!"], isFinal: true, options: [
        { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
        { label: "🔄 התחל מחדש", nextStepId: "start" },
      ]},
    ],
  },

  cosmetics: {
    businessType: "cosmetics",
    businessName: "קוסמטיקה & טיפוח",
    businessEmoji: "💄",
    greeting: "שלום! 💄 ברוכה הבאה לעולם הטיפוח!",
    exitIntentMessage: "חכי! 🎁 יש מתנה חינם עם כל הזמנה – רוצה לשמוע?",
    idleReminderMessage: "עדיין כאן? 💄 אשמח לעזור לך למצוא את המוצרים המושלמים!",
    whatsappNumber: "972501234567",
    steps: [
      { id: "start", messages: ["שלום יפה! 💄✨", "מה את מחפשת?"], options: [
        { label: "💋 איפור", nextStepId: "skin", value: "איפור" },
        { label: "🧴 טיפוח עור", nextStepId: "skin", value: "טיפוח עור" },
        { label: "💇 טיפוח שיער", nextStepId: "skin", value: "שיער" },
        { label: "🎁 סטים ומארזים", nextStepId: "summary", value: "מארזים" },
      ], collectField: "קטגוריה" },
      { id: "skin", messages: ["מה סוג העור/השיער שלך?"], options: [
        { label: "יבש", nextStepId: "summary", value: "יבש" },
        { label: "שמן", nextStepId: "summary", value: "שמן" },
        { label: "מעורב", nextStepId: "summary", value: "מעורב" },
        { label: "רגיש", nextStepId: "summary", value: "רגיש" },
      ], collectField: "סוג עור" },
      { id: "summary", messages: ["מושלם! 💝 נשלח לך המלצות אישיות ב-WhatsApp!"], isFinal: true, options: [
        { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
        { label: "🔄 התחל מחדש", nextStepId: "start" },
      ]},
    ],
  },

  baby: {
    businessType: "baby",
    businessName: "עולם התינוקות",
    businessEmoji: "👶",
    greeting: "שלום! 👶 ברוכים הבאים לחנות התינוקות!",
    exitIntentMessage: "רגע! 🍼 יש לנו מבצע על עגלות – רוצה לשמוע?",
    idleReminderMessage: "עדיין כאן? 👶 אשמח לעזור!",
    whatsappNumber: "972501234567",
    steps: [
      { id: "start", messages: ["שלום! 👶🍼 ברוכים הבאים!", "מה מעניין אותך?"], options: [
        { label: "🚼 עגלות", nextStepId: "age", value: "עגלות" },
        { label: "🛏️ מיטות ולולים", nextStepId: "age", value: "מיטות" },
        { label: "👕 ביגוד תינוקות", nextStepId: "age", value: "ביגוד" },
        { label: "🧸 צעצועים", nextStepId: "age", value: "צעצועים" },
      ], collectField: "קטגוריה" },
      { id: "age", messages: ["מה גיל התינוק?"], options: [
        { label: "0-6 חודשים", nextStepId: "summary", value: "0-6" },
        { label: "6-12 חודשים", nextStepId: "summary", value: "6-12" },
        { label: "1-2 שנים", nextStepId: "summary", value: "1-2" },
        { label: "2-4 שנים", nextStepId: "summary", value: "2-4" },
      ], collectField: "גיל" },
      { id: "summary", messages: ["מעולה! 🍼 נשלח לך הצעות מותאמות ב-WhatsApp!"], isFinal: true, options: [
        { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
        { label: "🔄 התחל מחדש", nextStepId: "start" },
      ]},
    ],
  },
  hotel: {
    businessType: "hotel",
    businessName: "מלון / צימר",
    businessEmoji: "🏨",
    greeting: "שלום! 👋 ברוכים הבאים. איך נוכל לעזור לכם עם הזמנת נופש?",
    exitIntentMessage: "רגע! יש לנו הצעות נופש מיוחדות 🌴",
    idleReminderMessage: "מה תרצו להזמין? יש לנו חבילות נופש מדהימות! 🏖️",
    whatsappNumber: "972500000000",
    steps: [
      {
        id: "start",
        messages: ["שלום! 👋 ברוכים הבאים.", "איך נוכל לעזור לכם היום?"],
        options: [
          { label: "🏖️ הזמנת חדר / צימר", nextStepId: "room_type", value: "הזמנה" },
          { label: "📋 בירור זמינות", nextStepId: "dates", value: "זמינות" },
          { label: "💰 מבצעים והטבות", nextStepId: "deals", value: "מבצעים" },
          { label: "❓ שאלה כללית", nextStepId: "summary", value: "שאלה" },
        ],
        collectField: "סוג_פנייה",
      },
      {
        id: "room_type",
        messages: ["מעולה! 🏨 איזה סוג חדר מעניין אתכם?"],
        options: [
          { label: "🛏️ חדר זוגי", nextStepId: "dates", value: "זוגי" },
          { label: "👨‍👩‍👧‍👦 חדר משפחתי", nextStepId: "dates", value: "משפחתי" },
          { label: "💎 סוויטה / פרימיום", nextStepId: "dates", value: "סוויטה" },
          { label: "🏡 יחידה עצמאית", nextStepId: "dates", value: "יחידה" },
        ],
        collectField: "סוג_חדר",
      },
      {
        id: "dates",
        messages: ["מתי תרצו להגיע? 📅"],
        options: [
          { label: "השבוע", nextStepId: "guests", value: "השבוע" },
          { label: "סוף שבוע הקרוב", nextStepId: "guests", value: "סופש" },
          { label: "בשבועות הקרובים", nextStepId: "guests", value: "שבועות" },
          { label: "עוד לא החלטנו", nextStepId: "guests", value: "גמיש" },
        ],
        collectField: "תאריך",
      },
      {
        id: "guests",
        messages: ["כמה אורחים? 👥"],
        options: [
          { label: "זוג", nextStepId: "summary", value: "2" },
          { label: "זוג + ילדים", nextStepId: "summary", value: "משפחה" },
          { label: "קבוצה (5+)", nextStepId: "summary", value: "קבוצה" },
        ],
        collectField: "אורחים",
      },
      {
        id: "deals",
        messages: ["יש לנו מבצעים מעולים! 🔥\nנשמח לשלוח לכם את ההצעות האחרונות ישירות ל-WhatsApp."],
        isFinal: true,
        options: [
          { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 חזרה להתחלה", nextStepId: "start" },
        ],
      },
      {
        id: "summary",
        messages: ["מעולה! 🎉 נשמח לעזור.\nנציג שלנו יחזור אליכם עם כל הפרטים ב-WhatsApp!"],
        isFinal: true,
        options: [
          { label: "📱 שלחו לי ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },

  general: {
    businessType: "general",
    businessName: "העסק שלנו",
    businessEmoji: "💼",
    greeting: "שלום! 💼 ברוכים הבאים!",
    exitIntentMessage: "רגע! 🙂 יש לנו הצעה מיוחדת בשבילך!",
    idleReminderMessage: "עדיין כאן? 💼 נשמח לעזור!",
    whatsappNumber: "972501234599",
    steps: [
      {
        id: "start",
        messages: ["שלום! 💼 ברוכים הבאים.", "איך נוכל לעזור?"],
        options: [
          { label: "📋 מידע על השירותים", nextStepId: "services" },
          { label: "💰 מחירים", nextStepId: "prices" },
          { label: "📞 יצירת קשר", nextStepId: "summary" },
        ],
      },
      {
        id: "services",
        messages: ["אנחנו מציעים מגוון שירותים!", "נשמח לספר לך עוד. שלח הודעה ונחזור אליך!"],
        options: [
          { label: "📱 שלח הודעה", nextStepId: "summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "prices",
        messages: ["💰 המחירים שלנו תחרותיים!", "נשמח לשלוח לך הצעת מחיר מותאמת אישית."],
        options: [
          { label: "📱 קבל הצעת מחיר", nextStepId: "summary" },
          { label: "⬅️ חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "summary",
        messages: ["מעולה! 🎉 נשמח לעזור.\nשלח הודעה ב-WhatsApp ונחזור אליך בהקדם!"],
        isFinal: true,
        options: [
          { label: "📱 שלח ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },
  "digital-signature-system": {
    businessType: "digital-signature-system",
    businessName: "מערכת חתימה דיגיטלית",
    businessEmoji: "✍️",
    greeting: "שלום! ✍️ ברוכים הבאים למערכת החתימה הדיגיטלית שלנו. איך נוכל לעזור?",
    exitIntentMessage: "רגע! ✍️ רוצה לשמוע איך חתימה דיגיטלית חוסכת לך זמן וכסף?",
    idleReminderMessage: "עדיין כאן? ✍️ אשמח לספר לך על הפתרון שלנו לחתימה דיגיטלית מאובטחת!",
    whatsappNumber: "972501234567",
    steps: [
      {
        id: "start",
        messages: ["שלום! ✍️ ברוכים הבאים למערכת החתימה הדיגיטלית.", "איך נוכל לעזור לך היום?"],
        options: [
          { label: "📝 מה זה חתימה דיגיטלית?", nextStepId: "what_is" },
          { label: "💰 מחירים וחבילות", nextStepId: "pricing" },
          { label: "🔒 אבטחה ותקנות", nextStepId: "security" },
          { label: "💬 דבר עם נציג", nextStepId: "human" },
        ],
      },
      {
        id: "what_is",
        messages: [
          "חתימה דיגיטלית מאפשרת לחתום על מסמכים מכל מקום ובכל זמן ✍️",
          "ללא צורך בהדפסה, סריקה או שליחה בדואר — הכל דיגיטלי ומאובטח!",
          "מה מעניין אותך?",
        ],
        options: [
          { label: "🏢 לעסקים", nextStepId: "business_use" },
          { label: "👤 לפרטיים", nextStepId: "personal_use" },
          { label: "🔙 חזרה לתפריט", nextStepId: "start" },
        ],
      },
      {
        id: "business_use",
        messages: [
          "לעסקים אנחנו מציעים:",
          "• חתימה על חוזים והסכמים\n• ניהול מסמכים מרכזי\n• תבניות מוכנות\n• API לשילוב במערכות קיימות",
          "רוצה לשמוע עוד?",
        ],
        options: [
          { label: "💰 מחירים", nextStepId: "pricing" },
          { label: "📞 השאר פרטים", nextStepId: "collect_name" },
          { label: "🔙 חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "personal_use",
        messages: [
          "לשימוש פרטי אנחנו מציעים:",
          "• חתימה על חוזי שכירות\n• מסמכים משפטיים\n• אישורים רשמיים\n• שמירה בענן מאובטח",
          "מעוניין/ת להתחיל?",
        ],
        options: [
          { label: "💰 מחירים", nextStepId: "pricing" },
          { label: "📞 השאר פרטים", nextStepId: "collect_name" },
          { label: "🔙 חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "pricing",
        messages: [
          "החבילות שלנו:",
          "🟢 בסיסי — ₪49/חודש — עד 20 מסמכים\n🔵 עסקי — ₪149/חודש — ללא הגבלה + API\n🟣 ארגוני — מותאם אישית — צוותים וניהול מתקדם",
          "איזו חבילה מתאימה לך?",
        ],
        options: [
          { label: "🟢 בסיסי", nextStepId: "collect_name", value: "בסיסי" },
          { label: "🔵 עסקי", nextStepId: "collect_name", value: "עסקי" },
          { label: "🟣 ארגוני", nextStepId: "collect_name", value: "ארגוני" },
          { label: "🔙 חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "security",
        messages: [
          "המערכת שלנו עומדת בכל התקנים:",
          "🔒 הצפנת SSL 256-bit\n📜 תקן eIDAS אירופי\n🏛️ תוקף משפטי מלא בישראל\n🛡️ אימות דו-שלבי",
          "רוצה להתחיל?",
        ],
        options: [
          { label: "📞 השאר פרטים", nextStepId: "collect_name" },
          { label: "💰 מחירים", nextStepId: "pricing" },
          { label: "🔙 חזרה", nextStepId: "start" },
        ],
      },
      {
        id: "human",
        messages: ["בשמחה! נציג ישמח לעזור לך 😊", "מה השם שלך?"],
        options: [],
        collectField: "name",
      },
      {
        id: "collect_name",
        messages: ["מעולה! ✍️ מה השם שלך?"],
        options: [],
        collectField: "name",
      },
      {
        id: "collect_phone",
        messages: ["תודה! מה מספר הטלפון שלך? 📱"],
        options: [],
        collectField: "phone",
      },
      {
        id: "collect_email",
        messages: ["ומה כתובת המייל? 📧"],
        options: [],
        collectField: "email",
      },
      {
        id: "summary",
        messages: ["תודה רבה! ✍️ ניצור איתך קשר בהקדם עם כל הפרטים על המערכת."],
        options: [
          { label: "📱 שלח ב-WhatsApp", nextStepId: "whatsapp" },
          { label: "🔄 התחל מחדש", nextStepId: "start" },
        ],
      },
    ],
  },
};
