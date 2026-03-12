import { useState } from "react";
import { Sparkles, Zap, MessageSquare, MousePointerClick, ChevronDown, ExternalLink, MousePointer } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import type { BusinessType } from "@/data/chatFlows";
import ChatWindow from "@/components/chat/ChatWindow";

const businessTypes: { type: BusinessType; emoji: string; name: string; desc: string }[] = [
  { type: "fruits", emoji: "🍎", name: "חנות פירות", desc: "סלי פירות, מבצעים" },
  { type: "realestate", emoji: "🏠", name: "נדל\"ן", desc: "קנייה, השכרה" },
  { type: "ambulance", emoji: "🚑", name: "אמבולנס", desc: "הסעות רפואיות" },
  { type: "cellular", emoji: "📱", name: "מוקד סלולר", desc: "חבילות, שדרוגים" },
  { type: "restaurant", emoji: "🍕", name: "מסעדה", desc: "הזמנות, משלוחים" },
  { type: "beauty", emoji: "💅", name: "מכון יופי", desc: "טיפולים, תורים" },
  { type: "gym", emoji: "💪", name: "חדר כושר", desc: "מנויים, חוגים" },
  { type: "lawyer", emoji: "⚖️", name: "עורך דין", desc: "ייעוץ משפטי" },
  { type: "clinic", emoji: "🦷", name: "מרפאת שיניים", desc: "בדיקות, טיפולים" },
  { type: "cleaning", emoji: "🧹", name: "ניקיון", desc: "דירות, משרדים" },
  { type: "garage", emoji: "🔧", name: "מוסך", desc: "טיפולים, תיקונים" },
  { type: "insurance", emoji: "🛡️", name: "ביטוח", desc: "רכב, דירה, בריאות" },
  { type: "photography", emoji: "📸", name: "צלם", desc: "חתונות, אירועים" },
  { type: "pets", emoji: "🐾", name: "חיות מחמד", desc: "מזון, וטרינר" },
  { type: "flowers", emoji: "💐", name: "פרחים", desc: "זרים, משלוחים" },
  { type: "travel", emoji: "✈️", name: "נסיעות", desc: "חופשות, דילים" },
  { type: "fashion", emoji: "👗", name: "אופנה", desc: "בוטיק, בגדים" },
  { type: "headcovers", emoji: "🧕", name: "כיסויי ראש", desc: "מטפחות, טורבנים" },
  { type: "jewelry", emoji: "💎", name: "תכשיטים", desc: "זהב, יהלומים" },
  { type: "shoes", emoji: "👟", name: "נעליים", desc: "ספורט, אלגנט" },
  { type: "electronics", emoji: "🖥️", name: "אלקטרוניקה", desc: "מחשבים, גאדג׳טים" },
  { type: "furniture", emoji: "🛋️", name: "רהיטים", desc: "סלון, חדר שינה" },
  { type: "cosmetics", emoji: "💄", name: "קוסמטיקה", desc: "איפור, טיפוח" },
  { type: "baby", emoji: "👶", name: "תינוקות", desc: "עגלות, ביגוד" },
];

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
  const [selected, setSelected] = useState<BusinessType | null>(null);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden" dir="rtl">
      {/* Background effects */}
      <div className="fixed inset-0 gradient-hero pointer-events-none" />
      <div className="fixed top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="fixed bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-pink/5 blur-[100px] pointer-events-none animate-pulse-glow" style={{ animationDelay: '1s' }} />

      {/* Hero */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 pt-16 pb-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium mb-8 glow-ring">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-foreground">הצ׳אט בוט שמגדיל מכירות</span>
          </div>
        </motion.div>

        <motion.h1
          className="text-5xl sm:text-7xl font-black mb-6 leading-[1.1] tracking-tight font-display"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <span className="text-foreground">הפוך כל גולש</span>
          <br />
          <span className="text-gradient">ללקוח משלם</span>
        </motion.h1>

        <motion.p
          className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          צ׳אט מכירתי שעובד 24/7 – הלקוח רק לוחץ על תשובות מוכנות
          והמערכת מובילה אותו עד לסגירה ב-WhatsApp
        </motion.p>

        {/* Exit intent highlight */}
        <motion.div
          className="max-w-xl mx-auto mb-10 p-4 rounded-2xl glass-strong glow-ring"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <div className="flex items-center gap-3 justify-center mb-2">
            <div className="w-10 h-10 rounded-xl gradient-cta flex items-center justify-center shadow-float">
              <MousePointer className="w-5 h-5 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-black text-foreground">🚀 קופץ בזמן נטישה!</h3>
          </div>
          <p className="text-muted-foreground text-sm leading-relaxed">
            כשגולש מנסה לעזוב את האתר – הצ׳אט קופץ אוטומטית עם הצעה מפתה.
            <br />
            <strong className="text-foreground">בחר/י תחום למטה ולחצ/י "ראה הדגמה באתר" כדי לחוות את זה! 👇</strong>
          </p>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          className="flex flex-wrap justify-center gap-6 sm:gap-10 mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl sm:text-3xl font-black text-gradient font-display">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Feature cards */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          {features.map((f) => (
            <div key={f.title} className="flex items-center gap-3 p-3 rounded-xl glass text-right">
              <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                <f.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">{f.title}</div>
                <div className="text-xs text-muted-foreground">{f.desc}</div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="flex flex-col items-center gap-2 text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <span className="text-sm">בחר תחום עסקי לדוגמה חיה</span>
          <ChevronDown className="w-5 h-5 animate-float" />
        </motion.div>
      </div>

      {/* Business selector */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 pb-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {businessTypes.map((biz, i) => (
            <motion.button
              key={biz.type}
              onClick={() => setSelected(biz.type)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.5 + i * 0.02 }}
              className={`group relative flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300 min-h-[44px]
                ${
                  selected === biz.type
                    ? "glass-strong glow-ring scale-[1.03]"
                    : "glass hover:glow-ring hover:scale-[1.03]"
                }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all duration-300
                ${selected === biz.type ? "gradient-primary shadow-float scale-110" : "bg-secondary group-hover:scale-110"}`}>
                {biz.emoji}
              </div>
              <span className="text-xs font-bold text-foreground">{biz.name}</span>
              <span className="text-[10px] text-muted-foreground leading-tight">{biz.desc}</span>
              {selected === biz.type && (
                <motion.div
                  className="absolute inset-0 rounded-xl border-2 border-primary/50"
                  layoutId="selector"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Demo site CTA + Chat */}
      <AnimatePresence mode="wait">
        {selected && (
          <motion.div
            key={selected}
            className="relative z-10 max-w-lg mx-auto px-4 py-8"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
          >
            {/* Demo site button */}
            <motion.button
              onClick={() => navigate(`/demo/${selected}`)}
              className="w-full mb-4 flex items-center justify-center gap-2 gradient-cta text-primary-foreground font-bold py-4 rounded-2xl shadow-float hover:opacity-90 transition-all text-base"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <ExternalLink className="w-5 h-5" />
              ראה הדגמה באתר – עם צ׳אט שקופץ בנטישה!
              <MousePointer className="w-4 h-4" />
            </motion.button>

            <ChatWindow businessType={selected} />
          </motion.div>
        )}
      </AnimatePresence>

      {!selected && (
        <motion.div
          className="relative z-10 text-center text-muted-foreground py-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <div className="w-16 h-16 rounded-2xl glass mx-auto mb-4 flex items-center justify-center">
            <MessageSquare className="w-7 h-7 text-muted-foreground/50" />
          </div>
          <p className="text-base font-medium">בחר סוג עסק למעלה כדי לראות את הצ׳אט בפעולה</p>
        </motion.div>
      )}
    </div>
  );
};

export default Index;
