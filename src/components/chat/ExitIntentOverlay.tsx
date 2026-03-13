import { useState, useEffect } from "react";
import { X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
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

    // Desktop: mouse leaves viewport top
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 5) setShow(true);
    };

    // Mobile: rapid scroll up (user trying to reach URL bar / leave)
    let lastScrollY = window.scrollY;
    let scrollUpDistance = 0;
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY < lastScrollY) {
        scrollUpDistance += lastScrollY - currentY;
        if (scrollUpDistance > 300 && currentY < 100) {
          setShow(true);
          scrollUpDistance = 0;
        }
      } else {
        scrollUpDistance = 0;
      }
      lastScrollY = currentY;
    };

    // Mobile + Desktop: tab/app switch (visibility change)
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        // Will show when user comes back
        setTimeout(() => {
          if (document.visibilityState === "visible" && !dismissed) {
            setShow(true);
          }
        }, 500);
      }
    };

    // Mobile: back button (popstate)
    const handlePopState = () => {
      if (!dismissed) {
        setShow(true);
        // Push state back so they stay on page
        window.history.pushState(null, "", window.location.href);
      }
    };

    // Push an extra history entry for back-button detection
    window.history.pushState(null, "", window.location.href);

    document.addEventListener("mousemove", handleMouseLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("mousemove", handleMouseLeave);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [dismissed]);

  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] bg-foreground/60 backdrop-blur-sm flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => { setShow(false); setDismissed(true); }}
      >
        <motion.div
          className="bg-card rounded-3xl shadow-float max-w-sm w-full p-8 relative overflow-hidden"
          dir="rtl"
          initial={{ opacity: 0, scale: 0.8, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 40 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Decorative gradient */}
          <div className="absolute top-0 left-0 right-0 h-1.5 gradient-primary" />
          
          <button
            onClick={() => { setShow(false); setDismissed(true); }}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-border transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center">
            <motion.div
              className="w-16 h-16 rounded-2xl gradient-primary mx-auto mb-4 flex items-center justify-center shadow-float"
              initial={{ rotate: -10, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.2 }}
            >
              <span className="text-3xl">{flow.businessEmoji}</span>
            </motion.div>
            <motion.p
              className="text-foreground font-bold text-xl mb-2 leading-snug"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              {flow.exitIntentMessage}
            </motion.p>
            <p className="text-muted-foreground text-sm mb-6">לא תרצה לפספס את זה! 🔥</p>
            <div className="flex flex-col gap-3">
              <motion.button
                onClick={() => { setShow(false); setDismissed(true); onStartChat(); }}
                className="min-h-[48px] rounded-xl gradient-cta text-primary-foreground font-semibold px-6 py-3.5 hover:opacity-90 transition-all shadow-float flex items-center justify-center gap-2"
                whileTap={{ scale: 0.97 }}
              >
                <Sparkles className="w-4 h-4" />
                כן, אני רוצה!
              </motion.button>
              <button
                onClick={() => { setShow(false); setDismissed(true); }}
                className="min-h-[44px] rounded-xl border-2 border-border text-muted-foreground font-medium px-6 py-3 hover:bg-muted transition-colors"
              >
                אולי אחר כך
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ExitIntentOverlay;
