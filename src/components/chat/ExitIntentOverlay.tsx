import { X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { BusinessType, ChatFlow } from "@/data/chatFlows";
import { chatFlows } from "@/data/chatFlows";
import { demoSiteContent, defaultDemoContent } from "@/data/demoSiteContent";
import type { DemoSiteData } from "@/data/demoSiteContent";
import type { ExitIntentEntryPoint } from "./ChatWindow";
import CategoryAvatar from "./CategoryAvatar";

interface Promotion {
  id: string;
  title: string;
  description: string;
  emoji: string;
  discount?: string;
  active: boolean;
}

interface ExitIntentOverlayProps {
  businessType: BusinessType;
  onStartChat: (entryPoint: ExitIntentEntryPoint) => void;
  onDismiss?: () => void;
  customFlow?: ChatFlow;
  customContent?: DemoSiteData;
  promotions?: Promotion[];
}

const ExitIntentOverlay = ({ businessType, onStartChat, onDismiss, customFlow, customContent, promotions }: ExitIntentOverlayProps) => {
  const flow = customFlow || chatFlows[businessType];
  const content = customContent || demoSiteContent[businessType] || defaultDemoContent;
  const accentHsl = content.accent;
  const glowHsl = content.accentGlow;

  // Get first active promotion for the CTA button text
  const activePromo = promotions?.find(p => p.active);
  const offerButtonText = activePromo
    ? `${activePromo.emoji} ${activePromo.title}${activePromo.discount ? ` — ${activePromo.discount}` : ''}`
    : '✨ יש לי הצעה מיוחדת בשבילך! 🎁';

  const handleDismiss = () => {
    onDismiss?.();
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleDismiss}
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
            onClick={handleDismiss}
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
              רגע! 🎁
            </motion.p>
            <motion.p
              className="text-muted-foreground text-sm mb-7"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
            >
              מה מעניין אותך?
            </motion.p>

            <div className="flex flex-col gap-2.5">
              <motion.button
                onClick={() => { handleDismiss(); onStartChat("offer"); }}
                className="min-h-[48px] rounded-xl text-primary-foreground font-bold px-5 py-3 transition-all flex items-center justify-center gap-2 text-sm"
                style={{
                  background: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))`,
                  boxShadow: `0 8px 25px hsl(${accentHsl} / 0.4)`,
                }}
                whileHover={{ scale: 1.02, boxShadow: `0 12px 35px hsl(${accentHsl} / 0.5)` }}
                whileTap={{ scale: 0.97 }}
              >
                <Sparkles className="w-4 h-4" />
                {offerButtonText}
              </motion.button>
              <motion.button
                onClick={() => { handleDismiss(); onStartChat("question"); }}
                className="min-h-[44px] rounded-xl font-semibold px-5 py-2.5 transition-all flex items-center justify-center gap-2 text-sm border"
                style={{
                  borderColor: `hsl(${accentHsl} / 0.4)`,
                  color: `hsl(${accentHsl})`,
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                💬 יש לי שאלה לפני שאעזוב
              </motion.button>
              <motion.button
                onClick={() => { handleDismiss(); onStartChat("value"); }}
                className="min-h-[44px] rounded-xl font-semibold px-5 py-2.5 transition-all flex items-center justify-center gap-2 text-sm border"
                style={{
                  borderColor: `hsl(${accentHsl} / 0.4)`,
                  color: `hsl(${accentHsl})`,
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                📋 קחו אותי לתפריט הראשי
              </motion.button>
              <button
                onClick={handleDismiss}
                className="min-h-[40px] rounded-xl text-muted-foreground font-medium px-5 py-2 hover:bg-muted/30 transition-colors text-xs"
              >
                לא עכשיו, תודה
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ExitIntentOverlay;
