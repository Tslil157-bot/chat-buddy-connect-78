import { useState, useEffect } from "react";
import { X, Sparkles, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { BusinessType } from "@/data/chatFlows";
import { chatFlows } from "@/data/chatFlows";
import { demoSiteContent, defaultDemoContent } from "@/data/demoSiteContent";

interface ExitIntentOverlayProps {
  businessType: BusinessType;
  onStartChat: () => void;
  onDismiss?: () => void;
}

const ExitIntentOverlay = ({ businessType, onStartChat }: ExitIntentOverlayProps) => {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const flow = chatFlows[businessType];
  const content = demoSiteContent[businessType] || defaultDemoContent;
  const accentHsl = content.accent;
  const glowHsl = content.accentGlow;

  useEffect(() => {
    if (dismissed) return;

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 5) setShow(true);
    };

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

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        setTimeout(() => {
          if (document.visibilityState === "visible" && !dismissed) {
            setShow(true);
          }
        }, 500);
      }
    };

    const handlePopState = () => {
      if (!dismissed) {
        setShow(true);
        window.history.pushState(null, "", window.location.href);
      }
    };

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
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => { setShow(false); setDismissed(true); }}
      >
        {/* Blurred dark overlay */}
        <div className="absolute inset-0 bg-background/70 backdrop-blur-md" />

        <motion.div
          className="relative bg-card/80 backdrop-blur-2xl rounded-3xl max-w-sm w-full p-8 overflow-hidden border border-border/50"
          dir="rtl"
          initial={{ opacity: 0, scale: 0.85, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 50 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top accent bar */}
          <div
            className="absolute top-0 left-0 right-0 h-1"
            style={{ background: `linear-gradient(90deg, hsl(${accentHsl}), hsl(${glowHsl}))` }}
          />

          {/* Glow orb */}
          <div
            className="absolute -top-20 left-1/2 -translate-x-1/2 w-60 h-60 rounded-full blur-[80px] opacity-20 pointer-events-none"
            style={{ background: `hsl(${accentHsl})` }}
          />

          <button
            onClick={() => { setShow(false); setDismissed(true); }}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-muted/50 backdrop-blur-sm flex items-center justify-center hover:bg-muted transition-colors border border-border/30"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>

          <div className="text-center relative z-10">
            <motion.div
              className="w-18 h-18 rounded-2xl mx-auto mb-5 flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))`,
                boxShadow: `0 8px 30px hsl(${accentHsl} / 0.4)`,
                width: "72px",
                height: "72px",
              }}
              initial={{ rotate: -15, scale: 0.7 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.15 }}
            >
              <MessageCircle className="w-8 h-8 text-primary-foreground" />
            </motion.div>

            <motion.p
              className="text-foreground font-black text-xl mb-2 leading-snug"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              {flow.exitIntentMessage}
            </motion.p>
            <motion.p
              className="text-muted-foreground text-sm mb-7"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
            >
              לא תרצה לפספס את זה! 🔥
            </motion.p>

            <div className="flex flex-col gap-3">
              <motion.button
                onClick={() => { setShow(false); setDismissed(true); onStartChat(); }}
                className="min-h-[52px] rounded-xl text-primary-foreground font-bold px-6 py-3.5 transition-all flex items-center justify-center gap-2 text-base"
                style={{
                  background: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))`,
                  boxShadow: `0 8px 25px hsl(${accentHsl} / 0.4)`,
                }}
                whileHover={{ scale: 1.02, boxShadow: `0 12px 35px hsl(${accentHsl} / 0.5)` }}
                whileTap={{ scale: 0.97 }}
              >
                <Sparkles className="w-4 h-4" />
                כן, אני רוצה!
              </motion.button>
              <button
                onClick={() => { setShow(false); setDismissed(true); }}
                className="min-h-[46px] rounded-xl border border-border/50 bg-card/40 backdrop-blur-sm text-muted-foreground font-medium px-6 py-3 hover:bg-card transition-colors text-sm"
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
