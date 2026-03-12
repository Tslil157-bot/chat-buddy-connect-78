import { useState, useEffect } from "react";
import { X, Sparkles } from "lucide-react";
import type { BusinessType } from "@/data/chatFlows";
import { chatFlows } from "@/data/chatFlows";

interface ExitIntentOverlayProps {
  businessType: BusinessType;
  onStartChat: () => void;
}

const ExitIntentOverlay = ({ businessType, onStartChat }: ExitIntentOverlayProps) => {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const flow = chatFlows[businessType];

  useEffect(() => {
    if (dismissed) return;
    const handler = (e: MouseEvent) => {
      if (e.clientY <= 5) setShow(true);
    };
    document.addEventListener("mousemove", handler);
    return () => document.removeEventListener("mousemove", handler);
  }, [dismissed]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-foreground/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-card rounded-3xl shadow-float max-w-sm w-full p-8 relative animate-slide-up overflow-hidden" dir="rtl">
        {/* Decorative gradient */}
        <div className="absolute top-0 left-0 right-0 h-1.5 gradient-primary" />
        
        <button
          onClick={() => { setShow(false); setDismissed(true); }}
          className="absolute top-4 left-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-border transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl gradient-primary mx-auto mb-4 flex items-center justify-center shadow-float">
            <span className="text-3xl">{flow.businessEmoji}</span>
          </div>
          <p className="text-foreground font-bold text-xl mb-2 leading-snug">{flow.exitIntentMessage}</p>
          <p className="text-muted-foreground text-sm mb-6">לא תרצה לפספס את זה! 🔥</p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => { setShow(false); setDismissed(true); onStartChat(); }}
              className="min-h-[48px] rounded-xl gradient-primary text-primary-foreground font-semibold px-6 py-3.5 hover:opacity-90 transition-all shadow-float flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              כן, אני רוצה!
            </button>
            <button
              onClick={() => { setShow(false); setDismissed(true); }}
              className="min-h-[44px] rounded-xl border-2 border-border text-muted-foreground font-medium px-6 py-3 hover:bg-muted transition-colors"
            >
              אולי אחר כך
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExitIntentOverlay;
