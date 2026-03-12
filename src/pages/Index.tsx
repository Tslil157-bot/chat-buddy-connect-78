import { useState } from "react";
import type { BusinessType } from "@/data/chatFlows";
import { chatFlows } from "@/data/chatFlows";
import ChatWindow, { ChatWidget } from "@/components/chat/ChatWindow";
import ExitIntentOverlay from "@/components/chat/ExitIntentOverlay";

const businessTypes: { type: BusinessType; emoji: string; name: string }[] = [
  { type: "fruits", emoji: "🍎", name: "חנות פירות" },
  { type: "realestate", emoji: "🏠", name: "נדל\"ן" },
  { type: "ambulance", emoji: "🚑", name: "אמבולנס ושירותים" },
  { type: "cellular", emoji: "📱", name: "מוקד סלולר" },
];

const Index = () => {
  const [selected, setSelected] = useState<BusinessType | null>(null);
  const [widgetOpen, setWidgetOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Exit intent for selected business */}
      {selected && (
        <ExitIntentOverlay
          businessType={selected}
          onStartChat={() => setWidgetOpen(true)}
        />
      )}

      {/* Widget */}
      {selected && widgetOpen && <ChatWidget businessType={selected} />}

      {/* Hero */}
      <div className="max-w-2xl mx-auto px-4 pt-16 pb-8 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
          צ׳אט חכם לעסקים
        </h1>
        <p className="text-muted-foreground text-lg mb-10">
          בחר סוג עסק וראה את הצ׳אט בפעולה – בלי הקלדה, רק לחיצות
        </p>

        {/* Business selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
          {businessTypes.map((biz) => (
            <button
              key={biz.type}
              onClick={() => { setSelected(biz.type); setWidgetOpen(false); }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all min-h-[44px]
                ${
                  selected === biz.type
                    ? "border-primary bg-accent text-foreground shadow-md"
                    : "border-border bg-card text-foreground hover:border-primary/50 hover:shadow-sm"
                }`}
            >
              <span className="text-3xl">{biz.emoji}</span>
              <span className="text-sm font-medium">{biz.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chat demo inline */}
      {selected && (
        <div className="max-w-lg mx-auto px-4 pb-16 animate-slide-up">
          <div className="rounded-2xl shadow-2xl overflow-hidden border border-border">
            <ChatWindow businessType={selected} fullPage={false} />
          </div>
        </div>
      )}

      {/* No selection prompt */}
      {!selected && (
        <div className="text-center text-muted-foreground py-12">
          <p className="text-lg">👆 בחר סוג עסק למעלה כדי להתחיל</p>
        </div>
      )}
    </div>
  );
};

export default Index;
