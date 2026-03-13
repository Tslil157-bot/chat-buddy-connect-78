import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Star, ShoppingCart, Heart, Truck, Shield, Clock, Phone } from "lucide-react";
import type { BusinessType } from "@/data/chatFlows";
import { chatFlows } from "@/data/chatFlows";
import { ChatWidget } from "@/components/chat/ChatWindow";
import ExitIntentOverlay from "@/components/chat/ExitIntentOverlay";

const demoSiteContent: Record<string, {
  heroTitle: string;
  heroSub: string;
  products: { name: string; price: string; badge?: string; img: string }[];
  bannerText: string;
  color: string;
}> = {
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
    color: "from-green-600 to-emerald-500",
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
    color: "from-blue-600 to-indigo-500",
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
    color: "from-pink-600 to-rose-500",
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
    color: "from-purple-600 to-violet-500",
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
    color: "from-amber-500 to-yellow-500",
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
    color: "from-orange-600 to-red-500",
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
    color: "from-cyan-600 to-blue-500",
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
    color: "from-red-600 to-orange-500",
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
    color: "from-fuchsia-600 to-pink-500",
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
    color: "from-rose-500 to-pink-500",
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
    color: "from-sky-500 to-blue-400",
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
    color: "from-slate-700 to-gray-600",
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
    color: "from-amber-700 to-yellow-600",
  },
};

// Fallback for business types without specific demo content
const defaultContent = {
  heroTitle: "ברוכים הבאים",
  heroSub: "השירות הכי טוב בישראל",
  products: [
    { name: "שירות פרימיום", price: "צור קשר", badge: "פופולרי", img: "⭐" },
    { name: "חבילה בסיסית", price: "צור קשר", img: "📦" },
    { name: "ייעוץ ראשוני", price: "חינם", badge: "חדש", img: "💬" },
    { name: "שירות מלא", price: "צור קשר", img: "🏆" },
  ],
  bannerText: "📞 ייעוץ ראשוני חינם!",
  color: "from-primary to-accent",
};

const BusinessDemo = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [exitShown, setExitShown] = useState(false);

  const businessType = type as BusinessType;
  const flow = chatFlows[businessType];

  useEffect(() => {
    // Auto-show widget after 2 seconds to simulate real behavior
    const timer = setTimeout(() => setWidgetOpen(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!flow) {
    navigate("/");
    return null;
  }

  const content = demoSiteContent[businessType] || defaultContent;

  return (
    <div className="min-h-screen bg-background relative" dir="rtl">
      {/* Demo banner */}
      <motion.div
        className="fixed top-0 left-0 right-0 z-[90] bg-primary text-primary-foreground text-center py-2 px-4 text-sm font-bold flex items-center justify-center gap-3"
        initial={{ y: -50 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <span className="hidden sm:inline">🎯 זו הדגמה – העבר/י את העכבר למעלה כדי לראות את הצ׳אט קופץ בנטישה!</span>
        <span className="sm:hidden">🎯 הדגמה – גלול מהר למעלה או צא מהדף לראות את הצ׳אט קופץ!</span>
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1 bg-primary-foreground/20 hover:bg-primary-foreground/30 px-3 py-1 rounded-full text-xs transition-colors"
        >
          <ArrowRight className="w-3 h-3" />
          חזרה
        </button>
      </motion.div>

      {/* Exit intent overlay */}
      <ExitIntentOverlay businessType={businessType} onStartChat={() => { setWidgetOpen(true); setExitShown(true); }} />

      {/* Chat widget */}
      {widgetOpen && <ChatWidget businessType={businessType} defaultOpen={exitShown} />}

      {/* Fake website header */}
      <header className={`pt-14 bg-gradient-to-l ${content.color} text-primary-foreground`}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{flow.businessEmoji}</span>
            <span className="text-xl font-black">{flow.businessName}</span>
          </div>
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-primary-foreground/80">
            <span className="hover:text-primary-foreground cursor-pointer transition-colors">ראשי</span>
            <span className="hover:text-primary-foreground cursor-pointer transition-colors">מוצרים</span>
            <span className="hover:text-primary-foreground cursor-pointer transition-colors">אודות</span>
            <span className="hover:text-primary-foreground cursor-pointer transition-colors">צור קשר</span>
          </nav>
          <div className="flex items-center gap-2">
            <button className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </button>
            <button className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center relative">
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[10px] font-bold flex items-center justify-center">2</span>
            </button>
          </div>
        </div>

        {/* Hero banner */}
        <div className="max-w-6xl mx-auto px-4 py-16 sm:py-24 text-center">
          <motion.h1
            className="text-4xl sm:text-6xl font-black mb-4 leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {content.heroTitle}
          </motion.h1>
          <motion.p
            className="text-lg sm:text-xl text-primary-foreground/80 mb-8 max-w-xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            {content.heroSub}
          </motion.p>
          <motion.button
            className="bg-primary-foreground text-foreground font-bold px-8 py-3 rounded-xl hover:scale-105 transition-transform"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            לכל המוצרים →
          </motion.button>
        </div>
      </header>

      {/* Promo banner */}
      <div className="bg-card border-y border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 text-center font-bold text-sm text-foreground">
          {content.bannerText}
        </div>
      </div>

      {/* Trust badges */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Truck, text: "משלוח מהיר" },
            { icon: Shield, text: "אחריות מלאה" },
            { icon: Clock, text: "תמיכה 24/7" },
            { icon: Phone, text: "שירות אישי" },
          ].map((badge) => (
            <div key={badge.text} className="flex items-center gap-3 p-3 rounded-xl glass text-center sm:text-right">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                <badge.icon className="w-5 h-5 text-muted-foreground" />
              </div>
              <span className="text-sm font-medium text-foreground">{badge.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Products grid */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-black text-foreground mb-6">המוצרים שלנו</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {content.products.map((product, i) => (
            <motion.div
              key={product.name}
              className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-card-hover transition-all duration-300 group cursor-pointer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * i }}
            >
              <div className="aspect-square bg-secondary flex items-center justify-center text-5xl relative">
                <span>{product.img}</span>
                {product.badge && (
                  <span className="absolute top-2 right-2 bg-destructive text-destructive-foreground text-[10px] font-bold px-2 py-1 rounded-full">
                    {product.badge}
                  </span>
                )}
                <button className="absolute top-2 left-2 w-8 h-8 rounded-full bg-card/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Heart className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              <div className="p-3">
                <h3 className="text-sm font-bold text-foreground mb-1">{product.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-black">{product.price}</span>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className="w-3 h-3 fill-brand-amber text-brand-amber" />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* More products placeholder */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-black text-foreground mb-6">מבצעים חמים 🔥</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={`bg-gradient-to-l ${content.color} rounded-2xl p-8 text-primary-foreground`}>
            <h3 className="text-2xl font-black mb-2">מבצע השבוע!</h3>
            <p className="text-primary-foreground/80 mb-4">הנחות מטורפות על מוצרים נבחרים</p>
            <button className="bg-primary-foreground text-foreground font-bold px-6 py-2 rounded-lg hover:scale-105 transition-transform text-sm">
              לצפייה במבצעים
            </button>
          </div>
          <div className="bg-card border border-border rounded-2xl p-8">
            <h3 className="text-2xl font-black text-foreground mb-2">משלוח חינם! 🚚</h3>
            <p className="text-muted-foreground mb-4">על כל הזמנה – ללא מינימום</p>
            <button className="gradient-primary text-primary-foreground font-bold px-6 py-2 rounded-lg hover:opacity-90 transition-opacity text-sm">
              הזמינו עכשיו
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-12 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-muted-foreground text-sm">
          <p className="mb-2">🎯 זהו אתר הדגמה – הצ׳אט קופץ כשהגולש מנסה לעזוב!</p>
          <p>© 2026 {flow.businessName} – כל הזכויות שמורות (הדגמה)</p>
        </div>
      </footer>
    </div>
  );
};

export default BusinessDemo;
