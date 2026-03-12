import { useState, useEffect } from "react";
import { X } from "lucide-react";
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
      if (e.clientY <= 5) {
        setShow(true);
      }
    };

    document.addEventListener("mousemove", handler);
    return () => document.removeEventListener("mousemove", handler);
  }, [dismissed]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-foreground/50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-card rounded-2xl shadow-2xl max-w-sm w-full p-6 relative animate-slide-up" dir="rtl">
        <button
          onClick={() => { setShow(false); setDismissed(true); }}
          className="absolute top-3 left-3 w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-border transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center">
          <div className="text-4xl mb-3">{flow.businessEmoji}</div>
          <p className="text-foreground font-semibold text-lg mb-2">{flow.exitIntentMessage}</p>
          <div className="flex flex-col gap-2 mt-4">
            <button
              onClick={() => { setShow(false); setDismissed(true); onStartChat(); }}
              className="min-h-[44px] rounded-full bg-primary text-primary-foreground font-medium px-6 py-3 hover:opacity-90 transition-opacity"
            >
              כן, אני רוצה! 🎉
            </button>
            <button
              onClick={() => { setShow(false); setDismissed(true); }}
              className="min-h-[44px] rounded-full border border-border text-muted-foreground font-medium px-6 py-3 hover:bg-muted transition-colors"
            >
              לא תודה
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExitIntentOverlay;
