import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Globe, Code, MousePointer, Sparkles } from "lucide-react";

interface PlatformSteps {
  name: string;
  icon: string;
  steps: { label: string; icon: typeof Copy; description: string }[];
  codePreview: { lines: string[]; highlightIndex: number };
  browserUrl: string;
}

const platforms: PlatformSteps[] = [
  {
    name: "WordPress",
    icon: "🔵",
    browserUrl: "wp-admin/theme-editor.php",
    steps: [
      { label: "העתק את הקוד", icon: Copy, description: "לחץ על ״העתק קוד״" },
      { label: "פתח את עורך התבנית", icon: Globe, description: "Appearance → Theme Editor → header.php" },
      { label: "הדבק ב-<head>", icon: Code, description: "🌐 כל האתר: ב-header.php לפני </head>" },
      { label: "הצ׳אט באוויר! 🎉", icon: Sparkles, description: "שמור ורענן — הצ׳אט בכל הדפים" },
    ],
    codePreview: {
      lines: ["<head>", "  <meta charset=\"utf-8\">", "  <link rel=\"stylesheet\" ...>", "  <script src=\".../widget.js\" defer>", "</head>"],
      highlightIndex: 3,
    },
  },
  {
    name: "Wix",
    icon: "🟣",
    browserUrl: "manage.wix.com/settings",
    steps: [
      { label: "העתק את הקוד", icon: Copy, description: "לחץ על ״העתק קוד״" },
      { label: "הגדרות → קוד מותאם", icon: Globe, description: "Settings → Advanced → Custom Code" },
      { label: "הוסף קוד → Head", icon: Code, description: "🌐 כל האתר: Head + All Pages" },
      { label: "הצ׳אט באוויר! 🎉", icon: Sparkles, description: "פרסם את האתר — הצ׳אט מופיע" },
    ],
    codePreview: {
      lines: ["<!-- Custom Code -->", "<!-- Location: Head -->", "<!-- Pages: All Pages -->", "<script src=\".../widget.js\" defer>", "<!-- End Custom Code -->"],
      highlightIndex: 3,
    },
  },
  {
    name: "Shopify",
    icon: "🟢",
    browserUrl: "admin/themes/edit",
    steps: [
      { label: "העתק את הקוד", icon: Copy, description: "לחץ על ״העתק קוד״" },
      { label: "ערוך קוד → theme.liquid", icon: Globe, description: "Online Store → Themes → Edit Code" },
      { label: "הדבק ב-<head>", icon: Code, description: "🌐 כל החנות: ב-theme.liquid לפני </head>" },
      { label: "הצ׳אט באוויר! 🎉", icon: Sparkles, description: "שמור — הצ׳אט בכל דפי החנות" },
    ],
    codePreview: {
      lines: ["<head>", "  {{ content_for_header }}", "  <link rel=\"stylesheet\" ...>", "  <script src=\".../widget.js\" defer>", "</head>"],
      highlightIndex: 3,
    },
  },
  {
    name: "HTML",
    icon: "📄",
    browserUrl: "index.html",
    steps: [
      { label: "העתק את הקוד", icon: Copy, description: "לחץ על ״העתק קוד״" },
      { label: "פתח את קובץ ה-HTML", icon: Globe, description: "פתח את header/layout המשותף" },
      { label: "הדבק ב-<head> או <body>", icon: Code, description: "🌐 Header = כל האתר, 📄 Body = עמוד ספציפי" },
      { label: "הצ׳אט באוויר! 🎉", icon: Sparkles, description: "העלה לשרת — הצ׳אט מופיע" },
    ],
    codePreview: {
      lines: ["<html>", "  <head>", "    <script src=\".../widget.js\" defer>", "  </head>", "  <body>...</body>"],
      highlightIndex: 2,
    },
  },
  {
    name: "GTM",
    icon: "📊",
    browserUrl: "tagmanager.google.com",
    steps: [
      { label: "העתק את הקוד", icon: Copy, description: "לחץ על ״העתק קוד״" },
      { label: "צור תגית Custom HTML", icon: Globe, description: "Tags → New → Custom HTML" },
      { label: "הדבק + Trigger", icon: Code, description: "🌐 All Pages = כל האתר" },
      { label: "הצ׳אט באוויר! 🎉", icon: Sparkles, description: "Publish — הצ׳אט בכל הדפים" },
    ],
    codePreview: {
      lines: ["<!-- Tag: Smart Chat -->", "<!-- Type: Custom HTML -->", "<!-- Trigger: All Pages -->", "<script src=\".../widget.js\" defer>", "<!-- End Tag -->"],
      highlightIndex: 3,
    },
  },
  {
    name: "Elementor",
    icon: "🔶",
    browserUrl: "wp-admin/elementor-custom-code",
    steps: [
      { label: "העתק את הקוד", icon: Copy, description: "לחץ על ״העתק קוד״" },
      { label: "Elementor → Custom Code", icon: Globe, description: "דורש Elementor Pro" },
      { label: "הוסף ל-<head>", icon: Code, description: "🌐 כל האתר: מיקום Head + כל האתר" },
      { label: "הצ׳אט באוויר! 🎉", icon: Sparkles, description: "שמור — הצ׳אט בכל הדפים" },
    ],
    codePreview: {
      lines: ["<!-- Elementor Custom Code -->", "<!-- Location: <head> -->", "<!-- Conditions: Entire Site -->", "<script src=\".../widget.js\" defer>", "<!-- End Code -->"],
      highlightIndex: 3,
    },
  },
];

const EmbedAnimatedDemo = () => {
  const [activePlatform, setActivePlatform] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const platform = platforms[activePlatform];
  const steps = platform.steps;

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev + 1 >= steps.length) return 0;
        return prev + 1;
      });
    }, 2500);
    return () => clearInterval(interval);
  }, [isPlaying, steps.length]);

  const handlePlatformChange = (index: number) => {
    setActivePlatform(index);
    setActiveStep(0);
    setIsPlaying(true);
  };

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

      {/* Platform selector */}
      <div className="flex flex-wrap gap-1.5">
        {platforms.map((p, i) => (
          <button
            key={p.name}
            onClick={() => handlePlatformChange(i)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all font-medium ${
              i === activePlatform
                ? "bg-primary/15 border-primary/40 text-primary shadow-sm"
                : "bg-secondary border-border text-muted-foreground hover:border-primary/20"
            }`}
          >
            {p.icon} {p.name}
          </button>
        ))}
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-1">
        {steps.map((_, i) => (
          <button
            key={i}
            onClick={() => { setActiveStep(i); setIsPlaying(false); }}
            className="flex-1 h-1.5 rounded-full transition-all duration-500"
            style={{
              background: i <= activeStep ? "hsl(var(--primary))" : "hsl(var(--muted))",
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
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/60" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
          <div className="flex-1 mx-2 h-5 bg-background/60 rounded text-[9px] text-muted-foreground flex items-center px-2" dir="ltr">
            {platform.browserUrl}
          </div>
        </div>

        <div className="relative h-[calc(100%-36px)]">
          <AnimatePresence mode="wait">
            {activeStep === 0 && (
              <motion.div
                key={`${activePlatform}-step0`}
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
                key={`${activePlatform}-step1`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <motion.div
                  className="bg-secondary border border-primary/30 rounded-lg px-5 py-3 text-center"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  style={{ borderColor: "hsl(var(--primary))", boxShadow: "0 0 16px hsl(var(--primary) / 0.15)" }}
                >
                  <span className="text-2xl block mb-1">{platform.icon}</span>
                  <span className="text-sm font-bold text-foreground">{platform.name}</span>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{steps[1].description}</p>
                </motion.div>
              </motion.div>
            )}

            {activeStep === 2 && (
              <motion.div
                key={`${activePlatform}-step2`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute inset-0 flex flex-col items-center justify-center px-6"
              >
                <div className="w-full max-w-xs bg-background rounded-lg border border-border p-3 text-[10px] font-mono" dir="ltr">
                  {platform.codePreview.lines.map((line, i) => (
                    <motion.div
                      key={i}
                      className={i === platform.codePreview.highlightIndex
                        ? "text-primary font-bold bg-primary/10 rounded px-1"
                        : "text-muted-foreground"
                      }
                      animate={i === platform.codePreview.highlightIndex ? { opacity: [0.5, 1, 0.5] } : {}}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      {line}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeStep === 3 && (
              <motion.div
                key={`${activePlatform}-step3`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="relative">
                  <div className="w-40 h-24 bg-background rounded-lg border border-border flex flex-col items-center justify-center text-muted-foreground text-[10px] gap-1">
                    <span className="text-lg">{platform.icon}</span>
                    האתר שלך
                  </div>
                  <motion.div
                    className="absolute -bottom-2 -left-2 w-10 h-10 rounded-full gradient-cta flex items-center justify-center shadow-float"
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.2, 1] }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                  >
                    <Sparkles className="w-4 h-4 text-primary-foreground" />
                  </motion.div>
                  <motion.div
                    className="absolute -bottom-1 left-10 bg-card border border-border rounded-lg px-2 py-1 text-[9px] text-foreground shadow-sm"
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
