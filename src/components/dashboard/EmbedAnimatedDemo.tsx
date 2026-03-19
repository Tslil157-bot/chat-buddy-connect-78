import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Globe, Code, MousePointer, Sparkles } from "lucide-react";

const steps = [
  {
    label: "העתק את הקוד",
    icon: Copy,
    description: "לחץ על כפתור ״העתק קוד״",
  },
  {
    label: "פתח את עורך האתר",
    icon: Globe,
    description: "היכנס לפאנל הניהול שלך",
  },
  {
    label: "הדבק ב-Header או בעמוד",
    icon: Code,
    description: "Header = כל האתר, Body = עמוד ספציפי",
  },
  {
    label: "הצ׳אט באוויר! 🎉",
    icon: Sparkles,
    description: "שמור ורענן — הצ׳אט מופיע",
  },
];

const EmbedAnimatedDemo = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div
      className="bg-card border border-border rounded-xl p-5 space-y-5"
      dir="rtl"
      onMouseEnter={() => setIsPlaying(false)}
      onMouseLeave={() => setIsPlaying(true)}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <MousePointer className="w-4 h-4 text-primary" />
          איך זה עובד?
        </h3>
        <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
          {isPlaying ? "▶ אוטומטי" : "⏸ עצור לצפייה"}
        </span>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-1">
        {steps.map((_, i) => (
          <button
            key={i}
            onClick={() => { setActiveStep(i); setIsPlaying(false); }}
            className="flex-1 h-1.5 rounded-full transition-all duration-500"
            style={{
              background: i <= activeStep
                ? "hsl(var(--primary))"
                : "hsl(var(--muted))",
              opacity: i <= activeStep ? 1 : 0.4,
            }}
          />
        ))}
      </div>

      {/* Animated demo area */}
      <div className="relative h-48 bg-secondary/40 rounded-xl border border-border overflow-hidden">
        {/* Fake browser chrome */}
        <div className="flex items-center gap-1.5 px-3 py-2 bg-secondary border-b border-border">
          <span className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
          <span className="w-2.5 h-2.5 rounded-full bg-brand-amber/60" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
          <div className="flex-1 mx-2 h-5 bg-background/60 rounded text-[9px] text-muted-foreground flex items-center px-2" dir="ltr">
            your-website.com
          </div>
        </div>

        <div className="relative h-[calc(100%-36px)]">
          <AnimatePresence mode="wait">
            {activeStep === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <motion.div
                  className="bg-primary/15 border border-primary/30 rounded-lg px-5 py-3 flex items-center gap-3"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Copy className="w-5 h-5 text-primary" />
                  <span className="text-sm font-semibold text-foreground">העתק קוד</span>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: 0.8 }}
                  >
                    <Check className="w-4 h-4 text-green-400" />
                  </motion.div>
                </motion.div>
              </motion.div>
            )}

            {activeStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute inset-0 flex items-center justify-center gap-4 px-4"
              >
                {["🔵 WordPress", "🟣 Wix", "🟢 Shopify"].map((p, i) => (
                  <motion.div
                    key={p}
                    className="bg-secondary border border-border rounded-lg px-3 py-2 text-xs font-medium text-foreground"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: i === 0 ? 1.1 : 1 }}
                    transition={{ delay: i * 0.15 }}
                    style={i === 0 ? { borderColor: "hsl(var(--primary))", boxShadow: "0 0 12px hsl(var(--primary) / 0.2)" } : {}}
                  >
                    {p}
                  </motion.div>
                ))}
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute inset-0 flex flex-col items-center justify-center px-6"
              >
                <div className="w-full max-w-xs bg-background rounded-lg border border-border p-3 text-[10px] font-mono" dir="ltr">
                  <div className="text-muted-foreground">&lt;html&gt;</div>
                  <div className="text-muted-foreground ml-2">&lt;body&gt;</div>
                  <div className="text-muted-foreground ml-4">...</div>
                  <motion.div
                    className="ml-4 text-primary font-bold bg-primary/10 rounded px-1"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    &lt;script&gt;/* Smart Chat */&lt;/script&gt;
                  </motion.div>
                  <div className="text-muted-foreground ml-2">&lt;/body&gt;</div>
                  <div className="text-muted-foreground">&lt;/html&gt;</div>
                </div>
              </motion.div>
            )}

            {activeStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="relative">
                  {/* Fake page */}
                  <div className="w-40 h-24 bg-background rounded-lg border border-border flex items-center justify-center text-muted-foreground text-[10px]">
                    האתר שלך
                  </div>
                  {/* Fake chat bubble */}
                  <motion.div
                    className="absolute -bottom-2 -left-2 w-10 h-10 rounded-full gradient-cta flex items-center justify-center shadow-float"
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.2, 1] }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                  >
                    <Sparkles className="w-4 h-4 text-primary-foreground" />
                  </motion.div>
                  <motion.div
                    className="absolute -bottom-1 left-10 bg-card border border-border rounded-lg px-2 py-1 text-[9px] text-foreground shadow-card-custom"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 }}
                  >
                    הצ׳אט פעיל! ✨
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Current step info */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary/15 flex items-center justify-center">
          {(() => {
            const Icon = steps[activeStep].icon;
            return <Icon className="w-4 h-4 text-primary" />;
          })()}
        </div>
        <div>
          <p className="text-sm font-bold text-foreground">
            שלב {activeStep + 1}: {steps[activeStep].label}
          </p>
          <p className="text-xs text-muted-foreground">{steps[activeStep].description}</p>
        </div>
      </div>
    </div>
  );
};

export default EmbedAnimatedDemo;
