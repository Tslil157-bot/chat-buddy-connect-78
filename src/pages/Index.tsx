import { Sparkles, Zap, MessageSquare, MousePointerClick, ChevronDown, MousePointer, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const businessTypes: { type: string; emoji: string; name: string; desc: string; category: string }[] = [
  { type: "fruits", emoji: "🍎", name: "חנות פירות", desc: "סלי פירות, מבצעים", category: "קמעונאות" },
  { type: "restaurant", emoji: "🍕", name: "מסעדה", desc: "הזמנות, משלוחים", category: "קמעונאות" },
  { type: "flowers", emoji: "💐", name: "פרחים", desc: "זרים, משלוחים", category: "קמעונאות" },
  { type: "pets", emoji: "🐾", name: "חיות מחמד", desc: "מזון, וטרינר", category: "קמעונאות" },
  { type: "fashion", emoji: "👗", name: "אופנה", desc: "בוטיק, בגדים", category: "אופנה ויופי" },
  { type: "headcovers", emoji: "🧕", name: "כיסויי ראש", desc: "מטפחות, טורבנים", category: "אופנה ויופי" },
  { type: "jewelry", emoji: "💎", name: "תכשיטים", desc: "זהב, יהלומים", category: "אופנה ויופי" },
  { type: "shoes", emoji: "👟", name: "נעליים", desc: "ספורט, אלגנט", category: "אופנה ויופי" },
  { type: "beauty", emoji: "💅", name: "מכון יופי", desc: "טיפולים, תורים", category: "אופנה ויופי" },
  { type: "cosmetics", emoji: "💄", name: "קוסמטיקה", desc: "איפור, טיפוח", category: "אופנה ויופי" },
  { type: "realestate", emoji: "🏠", name: "נדל\"ן", desc: "קנייה, השכרה", category: "שירותים" },
  { type: "lawyer", emoji: "⚖️", name: "עורך דין", desc: "ייעוץ משפטי", category: "שירותים" },
  { type: "insurance", emoji: "🛡️", name: "ביטוח", desc: "רכב, דירה, בריאות", category: "שירותים" },
  { type: "cleaning", emoji: "🧹", name: "ניקיון", desc: "דירות, משרדים", category: "שירותים" },
  { type: "photography", emoji: "📸", name: "צלם", desc: "חתונות, אירועים", category: "שירותים" },
  { type: "travel", emoji: "✈️", name: "נסיעות", desc: "חופשות, דילים", category: "שירותים" },
  { type: "ambulance", emoji: "🚑", name: "אמבולנס", desc: "הסעות רפואיות", category: "בריאות וספורט" },
  { type: "clinic", emoji: "🦷", name: "מרפאת שיניים", desc: "בדיקות, טיפולים", category: "בריאות וספורט" },
  { type: "gym", emoji: "💪", name: "חדר כושר", desc: "מנויים, חוגים", category: "בריאות וספורט" },
  { type: "cellular", emoji: "📱", name: "מוקד סלולר", desc: "חבילות, שדרוגים", category: "טכנולוגיה ובית" },
  { type: "electronics", emoji: "🖥️", name: "אלקטרוניקה", desc: "מחשבים, גאדג׳טים", category: "טכנולוגיה ובית" },
  { type: "furniture", emoji: "🛋️", name: "רהיטים", desc: "סלון, חדר שינה", category: "טכנולוגיה ובית" },
  { type: "baby", emoji: "👶", name: "תינוקות", desc: "עגלות, ביגוד", category: "טכנולוגיה ובית" },
  { type: "garage", emoji: "🔧", name: "מוסך", desc: "טיפולים, תיקונים", category: "טכנולוגיה ובית" },
];

const categories = ["הכל", "קמעונאות", "אופנה ויופי", "שירותים", "בריאות וספורט", "טכנולוגיה ובית"];

const stats = [
  { value: "95%", label: "שיעור מענה" },
  { value: "3x", label: "יותר לידים" },
  { value: "24/7", label: "זמינות מלאה" },
  { value: "30s", label: "זמן תגובה" },
];

const features = [
  { icon: MousePointerClick, title: "ללא הקלדה", desc: "הלקוח רק לוחץ – בלי להקליד מילה" },
  { icon: Zap, title: "מענה מיידי", desc: "תגובה אוטומטית 24/7 בכל שעה" },
  { icon: MessageSquare, title: "ל-WhatsApp", desc: "מעביר את הליד ישירות לוואטסאפ" },
];

const Index = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("הכל");

  const filteredTypes = activeCategory === "הכל"
    ? businessTypes
    : businessTypes.filter((b) => b.category === activeCategory);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden" dir="rtl">
      {/* Background effects */}
      <div className="fixed inset-0 gradient-hero pointer-events-none" />
      <div className="fixed top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="fixed bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-pink/5 blur-[100px] pointer-events-none animate-pulse-glow" style={{ animationDelay: "1s" }} />

      {/* Hero */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-16 pb-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full glass text-base font-bold mb-8 glow-ring">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="text-foreground">הצ׳אט בוט החכם שמגדיל מכירות</span>
          </div>
        </motion.div>

        <motion.h1
          className="text-5xl sm:text-7xl lg:text-8xl font-black mb-7 leading-[1.05] tracking-tight font-display"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <span className="text-foreground">הפוך כל גולש</span>
          <br />
          <span className="text-gradient">ללקוח משלם</span>
        </motion.h1>

        <motion.p
          className="text-muted-foreground text-lg sm:text-2xl max-w-3xl mx-auto mb-10 leading-relaxed font-medium"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          צ׳אט מכירתי אוטומטי שעובד <strong className="text-foreground">24/7</strong> — הלקוח רק לוחץ על תשובות מוכנות
          <br className="hidden sm:block" />
          והמערכת מובילה אותו עד לסגירה ב-<strong className="text-foreground">WhatsApp</strong>
        </motion.p>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-4 gap-3 sm:gap-6 max-w-xl mx-auto mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {stats.map((s) => (
            <div key={s.label} className="p-4 rounded-2xl glass-strong text-center">
              <div className="text-2xl sm:text-3xl font-black text-gradient font-display">{s.value}</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1 font-medium">{s.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Feature cards */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {features.map((f) => (
            <div key={f.title} className="flex flex-col items-center gap-3 p-6 rounded-2xl glass-strong text-center">
              <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center shadow-float">
                <f.icon className="w-7 h-7 text-primary-foreground" />
              </div>
              <div className="text-lg font-extrabold text-foreground">{f.title}</div>
              <div className="text-sm text-muted-foreground leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </motion.div>

        {/* Exit intent CTA */}
        <motion.div
          className="max-w-lg mx-auto mb-8 p-4 rounded-2xl glass-strong border border-primary/20"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="flex items-center gap-3 justify-center">
            <MousePointer className="w-5 h-5 text-primary" />
            <p className="text-sm sm:text-base text-muted-foreground">
              <strong className="text-foreground">🚀 קופץ בזמן נטישה!</strong>{" "}
              בחר/י תחום למטה כדי לחוות את זה 👇
            </p>
          </div>
        </motion.div>
      </div>

      {/* Category filter + Grid */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 pb-16">
        {/* Category tabs */}
        <motion.div
          className="flex gap-1.5 overflow-x-auto pb-4 mb-5 scrollbar-none justify-start sm:justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 flex-shrink-0 ${
                activeCategory === cat
                  ? "gradient-cta text-primary-foreground shadow-float"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Business cards grid */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          layout
        >
          {filteredTypes.map((biz, i) => (
            <motion.button
              key={biz.type}
              onClick={() => navigate(`/demo/${biz.type}`)}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: i * 0.02 }}
              className="group relative flex flex-col items-center gap-2.5 p-4 sm:p-5 rounded-2xl transition-all duration-300 glass hover:glass-strong hover:glow-ring hover:scale-[1.03] hover:shadow-card-hover"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl transition-all duration-300 bg-secondary group-hover:gradient-primary group-hover:shadow-float group-hover:scale-110">
                {biz.emoji}
              </div>
              <div className="text-center">
                <span className="text-sm font-bold text-foreground block">{biz.name}</span>
                <span className="text-[11px] text-muted-foreground leading-tight">{biz.desc}</span>
              </div>
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ background: "radial-gradient(circle at 50% 0%, hsl(262 83% 58% / 0.08) 0%, transparent 70%)" }} />
              <ArrowLeft className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-[-4px] absolute bottom-3 left-3" />
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default Index;
