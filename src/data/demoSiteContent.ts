export interface DemoProduct {
  name: string;
  price: string;
  badge?: string;
  img: string;
}

export interface DemoSiteData {
  heroTitle: string;
  heroSub: string;
  products: DemoProduct[];
  bannerText: string;
  accent: string;       // HSL value for dynamic accent
  accentGlow: string;   // lighter glow variant
}

export const demoSiteContent: Record<string, DemoSiteData> = {
  fruits: {
    heroTitle: "פירות טריים עד הבית",
    heroSub: "הכי טרי, הכי טעים, הכי מהיר",
    products: [
      { name: "סל פירות פרימיום", price: "₪89", badge: "הכי נמכר", img: "🍎🍊🍇" },
      { name: "מארז אקזוטי", price: "₪129", img: "🥭🥝🍍" },
      { name: "סל בריאות", price: "₪69", badge: "חדש", img: "🫐🍓🍒" },
      { name: "מגש פירות לאירוע", price: "₪199", img: "🍉🍑🍋" },
    ],
    bannerText: "🚚 משלוח חינם מעל ₪100!",
    accent: "152 76% 42%",
    accentGlow: "152 76% 55%",
  },
  realestate: {
    heroTitle: "הנכס המושלם מחכה לך",
    heroSub: "מאות נכסים להשכרה ומכירה באזורך",
    products: [
      { name: "דירת 3 חדרים, ת״א", price: "₪2.1M", badge: "חם!", img: "🏢" },
      { name: "פנטהאוז, הרצליה", price: "₪4.5M", img: "🌇" },
      { name: "דירת גן, רעננה", price: "₪2.8M", badge: "חדש", img: "🏡" },
      { name: "סטודיו, ירושלים", price: "₪1.2M", img: "🏠" },
    ],
    bannerText: "🏠 ייעוץ משכנתא חינם!",
    accent: "226 70% 55%",
    accentGlow: "226 70% 65%",
  },
  fashion: {
    heroTitle: "אופנה שמרגישה נכון",
    heroSub: "קולקציית קיץ 2026 – עכשיו בחנות",
    products: [
      { name: "שמלת מקסי פרחונית", price: "₪289", badge: "בסט סלר", img: "👗" },
      { name: "ג׳ינס סלים פיט", price: "₪199", img: "👖" },
      { name: "חולצת סאטן אלגנט", price: "₪149", badge: "1+1", img: "👚" },
      { name: "בלייזר אוברסייז", price: "₪349", img: "🧥" },
    ],
    bannerText: "🔥 SALE עד 50% הנחה!",
    accent: "340 75% 55%",
    accentGlow: "340 75% 65%",
  },
  headcovers: {
    heroTitle: "כיסויי ראש בעיצוב אישי",
    heroSub: "מטפחות, טורבנים וכובעים – קולקציה חדשה",
    products: [
      { name: "מטפחת משי איטלקי", price: "₪189", badge: "פופולרי", img: "🧕" },
      { name: "טורבן קטיפה", price: "₪149", img: "👒" },
      { name: "סט מטפחות 3 יח׳", price: "₪249", badge: "מבצע", img: "🎀" },
      { name: "כובע קש אלגנטי", price: "₪129", img: "👒" },
    ],
    bannerText: "💝 משלוח חינם + אריזת מתנה!",
    accent: "270 70% 55%",
    accentGlow: "270 70% 65%",
  },
  jewelry: {
    heroTitle: "תכשיטים שמספרים סיפור",
    heroSub: "יהלומים, זהב ואבני חן – עיצוב ישראלי",
    products: [
      { name: "טבעת יהלום סוליטר", price: "₪3,900", badge: "נמכר ביותר", img: "💍" },
      { name: "שרשרת זהב 14K", price: "₪1,200", img: "📿" },
      { name: "עגילי פנינה", price: "₪890", badge: "חדש", img: "✨" },
      { name: "צמיד טניס", price: "₪2,500", img: "⌚" },
    ],
    bannerText: "💎 חריטה אישית חינם!",
    accent: "38 90% 50%",
    accentGlow: "38 90% 62%",
  },
  shoes: {
    heroTitle: "צעד בסטייל",
    heroSub: "נעליים לכל אירוע – מותגים מובילים",
    products: [
      { name: "סניקרס Nike Air", price: "₪449", badge: "חם!", img: "👟" },
      { name: "מגפיים עור", price: "₪599", img: "🥾" },
      { name: "עקבים אלגנט", price: "₪349", badge: "-30%", img: "👠" },
      { name: "סנדלי קיץ", price: "₪199", img: "🩴" },
    ],
    bannerText: "🚚 משלוח חינם + החלפה בחינם!",
    accent: "20 85% 52%",
    accentGlow: "20 85% 62%",
  },
  cellular: {
    heroTitle: "חבילות סלולר במחירי רצפה",
    heroSub: "כל החבילות, כל הרשתות, מקום אחד",
    products: [
      { name: "חבילת אינסוף", price: "₪49/חודש", badge: "הכי פופולרי", img: "📱" },
      { name: "חבילה משפחתית", price: "₪99/חודש", img: "👨‍👩‍👧‍👦" },
      { name: "חבילת גלישה 100GB", price: "₪39/חודש", badge: "חדש", img: "🌐" },
      { name: "קו עסקי", price: "₪59/חודש", img: "💼" },
    ],
    bannerText: "📱 חודש ראשון חינם!",
    accent: "190 85% 48%",
    accentGlow: "190 85% 60%",
  },
  restaurant: {
    heroTitle: "טעמים שמרגשים",
    heroSub: "הזמינו עכשיו – מגיע חם עד אליכם",
    products: [
      { name: "פיצה משפחתית", price: "₪69", badge: "הכי נמכר", img: "🍕" },
      { name: "המבורגר פרימיום", price: "₪59", img: "🍔" },
      { name: "סושי מיקס 40 יח׳", price: "₪129", badge: "חדש", img: "🍣" },
      { name: "ארוחת בוקר זוגית", price: "₪139", img: "🥞" },
    ],
    bannerText: "🏍️ משלוח חינם מעל ₪80!",
    accent: "4 80% 55%",
    accentGlow: "4 80% 65%",
  },
  beauty: {
    heroTitle: "את ראויה לטיפול מפנק",
    heroSub: "טיפולי פנים, מניקור ועוד – הזמיני תור",
    products: [
      { name: "טיפול פנים אנטי-אייג׳", price: "₪350", badge: "פופולרי", img: "✨" },
      { name: "מניקור + פדיקור", price: "₪180", img: "💅" },
      { name: "לייזר - אזור בחירה", price: "₪299", badge: "-40%", img: "⚡" },
      { name: "עיצוב גבות", price: "₪80", img: "🪞" },
    ],
    bannerText: "💅 טיפול ראשון ב-50% הנחה!",
    accent: "300 72% 55%",
    accentGlow: "300 72% 65%",
  },
  cosmetics: {
    heroTitle: "גלי את היופי הטבעי שלך",
    heroSub: "מוצרי טיפוח ואיפור – מותגים מובילים",
    products: [
      { name: "סרום ויטמין C", price: "₪189", badge: "בסט סלר", img: "🧴" },
      { name: "פלטת צלליות 12 גוונים", price: "₪149", img: "🎨" },
      { name: "קרם לחות 24 שעות", price: "₪99", badge: "חדש", img: "✨" },
      { name: "שפתון מאט", price: "₪69", img: "💋" },
    ],
    bannerText: "🎁 מתנה חינם עם כל הזמנה!",
    accent: "350 70% 55%",
    accentGlow: "350 70% 65%",
  },
  baby: {
    heroTitle: "הכל לתינוק שלך",
    heroSub: "עגלות, ביגוד, צעצועים ועוד – במשלוח עד הבית",
    products: [
      { name: "עגלת טיולון קלה", price: "₪1,290", badge: "מומלץ", img: "🚼" },
      { name: "סט בגדי תינוק 5 חלקים", price: "₪149", img: "👶" },
      { name: "לול מתקפל", price: "₪490", badge: "חדש", img: "🛏️" },
      { name: "משחקי התפתחות", price: "₪89", img: "🧸" },
    ],
    bannerText: "🍼 10% הנחה להורים חדשים!",
    accent: "200 80% 52%",
    accentGlow: "200 80% 65%",
  },
  electronics: {
    heroTitle: "טכנולוגיה במחירים חכמים",
    heroSub: "סמארטפונים, מחשבים ועוד – אחריות מלאה",
    products: [
      { name: "אוזניות אלחוטיות Pro", price: "₪399", badge: "חם!", img: "🎧" },
      { name: "טאבלט 10 אינץ׳", price: "₪899", img: "📱" },
      { name: "מחשב נייד i7", price: "₪3,490", badge: "מבצע", img: "💻" },
      { name: "רמקול בלוטוס", price: "₪249", img: "🔊" },
    ],
    bannerText: "🎧 אחריות 3 שנים + משלוח חינם!",
    accent: "220 15% 45%",
    accentGlow: "220 15% 58%",
  },
  furniture: {
    heroTitle: "עיצוב הבית מתחיל כאן",
    heroSub: "רהיטים בסגנון שלך – הרכבה ומשלוח חינם",
    products: [
      { name: "ספת פינתית מודרנית", price: "₪4,900", badge: "נמכר ביותר", img: "🛋️" },
      { name: "שולחן אוכל אלון", price: "₪2,900", img: "🍽️" },
      { name: "ארון בגדים הזזה", price: "₪3,200", badge: "חדש", img: "🚪" },
      { name: "מיטה זוגית + מזרן", price: "₪3,500", img: "🛏️" },
    ],
    bannerText: "🏠 הרכבה + משלוח חינם!",
    accent: "32 75% 45%",
    accentGlow: "32 75% 58%",
  },
  "digital-signature-system": {
    heroTitle: "חתימה דיגיטלית מאובטחת",
    heroSub: "חתמו על מסמכים מכל מקום — מהיר, חוקי ומאובטח",
    products: [
      { name: "חבילת בסיסי", price: "₪49/חודש", badge: "פופולרי", img: "📝" },
      { name: "חבילת עסקי", price: "₪149/חודש", badge: "מומלץ", img: "🏢" },
      { name: "חבילת ארגוני", price: "מותאם אישית", img: "🏛️" },
      { name: "ניסיון חינם", price: "14 יום", badge: "חדש", img: "🎁" },
    ],
    bannerText: "✍️ נסו חינם 14 יום — ללא כרטיס אשראי!",
    accent: "210 80% 50%",
    accentGlow: "210 80% 65%",
  },
};

export const defaultDemoContent: DemoSiteData = {
  heroTitle: "ברוכים הבאים",
  heroSub: "השירות הכי טוב בישראל",
  products: [
    { name: "שירות פרימיום", price: "צור קשר", badge: "פופולרי", img: "⭐" },
    { name: "חבילה בסיסית", price: "צור קשר", img: "📦" },
    { name: "ייעוץ ראשוני", price: "חינם", badge: "חדש", img: "💬" },
    { name: "שירות מלא", price: "צור קשר", img: "🏆" },
  ],
  bannerText: "📞 ייעוץ ראשוני חינם!",
  accent: "262 83% 58%",
  accentGlow: "262 83% 70%",
};
