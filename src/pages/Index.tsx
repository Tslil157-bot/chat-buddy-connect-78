import { useState } from "react";
import { Sparkles, Zap, MessageSquare, MousePointerClick } from "lucide-react";
import type { BusinessType } from "@/data/chatFlows";
import ChatWindow, { ChatWidget } from "@/components/chat/ChatWindow";
import ExitIntentOverlay from "@/components/chat/ExitIntentOverlay";

const businessTypes: { type: BusinessType; emoji: string; name: string; desc: string }[] = [
  { type: "fruits", emoji: "🍎", name: "חנות פירות", desc: "סלי פירות, מבצעים, משלוחים" },
  { type: "realestate", emoji: "🏠", name: "נדל\"ן", desc: "קנייה, השכרה, הערכת שווי" },
  { type: "ambulance", emoji: "🚑", name: "אמבולנס", desc: "הסעות רפואיות, חירום" },
  { type: "cellular", emoji: "📱", name: "מוקד סלולר", desc: "חבילות, שדרוגים, ניוד" },
  { type: "restaurant", emoji: "🍕", name: "מסעדה", desc: "הזמנת שולחן, משלוחים, תפריט" },
  { type: "beauty", emoji: "💅", name: "מכון יופי", desc: "תספורת, מניקור, טיפולי פנים" },
  { type: "gym", emoji: "💪", name: "חדר כושר", desc: "מנויים, חוגים, מאמן אישי" },
  { type: "lawyer", emoji: "⚖️", name: "עורך דין", desc: "ייעוץ משפטי, דיני משפחה, נדל\"ן" },
  { type: "clinic", emoji: "🦷", name: "מרפאת שיניים", desc: "בדיקות, הלבנה, השתלות" },
  { type: "cleaning", emoji: "🧹", name: "שירותי ניקיון", desc: "דירות, משרדים, ספות" },
  { type: "garage", emoji: "🔧", name: "מוסך", desc: "טיפולים, תיקונים, טסט" },
  { type: "insurance", emoji: "🛡️", name: "ביטוח", desc: "רכב, דירה, בריאות, עסק" },
  { type: "photography", emoji: "📸", name: "צלם", desc: "חתונות, משפחה, מוצרים" },
  { type: "pets", emoji: "🐾", name: "חיות מחמד", desc: "מזון, וטרינר, גרומר" },
  { type: "flowers", emoji: "💐", name: "חנות פרחים", desc: "זרים, סידורים, משלוחים" },
  { type: "travel", emoji: "✈️", name: "סוכנות נסיעות", desc: "חופשות, דילים, מלונות" },
];

const features = [
  { icon: MousePointerClick, title: "ללא הקלדה", desc: "רק לחיצות – הלקוח בוחר תשובות מוכנות" },
  { icon: Zap, title: "תגובה מיידית", desc: "מענה אוטומטי 24/7 ללא המתנה" },
  { icon: MessageSquare, title: "WhatsApp מובנה", desc: "המשך שיחה ישירות ב-WhatsApp" },
];

const Index = () => {
  const [selected, setSelected] = useState<BusinessType | null>(null);
  const [widgetOpen, setWidgetOpen] = useState(false);

  return (
    <div className="min-h-screen gradient-hero" dir="rtl">
      {selected && (
        <ExitIntentOverlay businessType={selected} onStartChat={() => setWidgetOpen(true)} />
      )}
      {selected && widgetOpen && <ChatWidget businessType={selected} />}

      {/* Hero */}
      <div className="max-w-3xl mx-auto px-4 pt-14 pb-6 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20">
          <Sparkles className="w-4 h-4" />
          צ׳אט חכם שמוכר בשבילך
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground mb-4 leading-tight tracking-tight">
          הפוך כל גולש
          <span className="block gradient-primary bg-clip-text text-transparent">ללקוח משלם</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-8 leading-relaxed">
          צ׳אט מכירתי שעובד 24/7 – הלקוח רק לוחץ על תשובות מוכנות,
          והמערכת מובילה אותו עד לסגירה
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {features.map((f) => (
            <div key={f.title} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-card shadow-card-custom border border-border/50 text-sm">
              <f.icon className="w-4 h-4 text-primary" />
              <span className="font-medium text-foreground">{f.title}</span>
              <span className="text-muted-foreground hidden sm:inline">– {f.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Business selector */}
      <div className="max-w-5xl mx-auto px-4 pb-4">
        <p className="text-center text-sm text-muted-foreground font-medium mb-4">👇 בחר סוג עסק לדוגמה חיה ({businessTypes.length} תחומים)</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
          {businessTypes.map((biz) => (
            <button
              key={biz.type}
              onClick={() => { setSelected(biz.type); setWidgetOpen(false); }}
              className={`group flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all duration-300 min-h-[44px]
                ${
                  selected === biz.type
                    ? "border-primary bg-card shadow-card-hover scale-[1.02]"
                    : "border-border/60 bg-card/80 hover:border-primary/40 hover:shadow-card-hover hover:scale-[1.02]"
                }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-all duration-300
                ${selected === biz.type ? "gradient-primary shadow-float scale-110" : "bg-muted group-hover:scale-105"}`}>
                {biz.emoji}
              </div>
              <span className="text-sm font-semibold text-foreground">{biz.name}</span>
              <span className="text-[11px] text-muted-foreground leading-tight">{biz.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat demo */}
      {selected && (
        <div className="max-w-lg mx-auto px-4 py-8 animate-slide-up">
          <ChatWindow businessType={selected} />
        </div>
      )}

      {!selected && (
        <div className="text-center text-muted-foreground py-16">
          <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
            <MessageSquare className="w-7 h-7 text-muted-foreground/50" />
          </div>
          <p className="text-base font-medium">בחר סוג עסק למעלה כדי לראות את הצ׳אט בפעולה</p>
        </div>
      )}
    </div>
  );
};

export default Index;
