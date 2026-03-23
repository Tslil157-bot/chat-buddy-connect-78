import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Star, ShoppingCart, Heart, Truck, Shield, Clock, Phone, Zap, ChevronLeft, X } from "lucide-react";
import type { BusinessType, ChatFlow } from "@/data/chatFlows";
import { chatFlows } from "@/data/chatFlows";
import { ChatWidget, type ExitIntentEntryPoint } from "@/components/chat/ChatWindow";
import ExitIntentOverlay from "@/components/chat/ExitIntentOverlay";
import { demoSiteContent, defaultDemoContent } from "@/data/demoSiteContent";
import type { DemoSiteData, DemoProduct } from "@/data/demoSiteContent";

const trustBadges = [
  { icon: Truck, text: "משלוח מהיר", sub: "עד 24 שעות" },
  { icon: Shield, text: "אחריות מלאה", sub: "100% מוגן" },
  { icon: Clock, text: "תמיכה 24/7", sub: "תמיד כאן" },
  { icon: Phone, text: "שירות אישי", sub: "מענה מיידי" },
];

const ProductCard = ({ product, index, accentHsl }: { product: DemoProduct; index: number; accentHsl: string }) => (
  <motion.div
    className="group relative rounded-2xl overflow-hidden cursor-pointer"
    initial={{ opacity: 0, y: 30, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.5, delay: 0.08 * index, ease: [0.22, 1, 0.36, 1] }}
    whileHover={{ y: -6, transition: { duration: 0.25 } }}
  >
    {/* Glass card */}
    <div className="relative bg-card/60 backdrop-blur-xl border border-border/50 rounded-2xl overflow-hidden transition-all duration-500 group-hover:border-border">
      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(circle at 50% 0%, hsl(${accentHsl} / 0.12) 0%, transparent 70%)`,
        }}
      />

      {/* Product image area */}
      <div className="relative aspect-square flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(circle at 50% 80%, hsl(${accentHsl} / 0.15) 0%, transparent 60%)`,
          }}
        />
        <motion.span
          className="text-6xl relative z-10 drop-shadow-lg"
          whileHover={{ scale: 1.15, rotate: [0, -5, 5, 0] }}
          transition={{ duration: 0.4 }}
        >
          {product.img}
        </motion.span>

        {product.badge && (
          <motion.span
            className="absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-full z-20 text-primary-foreground"
            style={{ background: `hsl(${accentHsl})` }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 + 0.08 * index, type: "spring" }}
          >
            {product.badge}
          </motion.span>
        )}

        <button className="absolute top-3 left-3 w-9 h-9 rounded-full bg-card/70 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-card border border-border/50 z-20">
          <Heart className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Info */}
      <div className="p-4 space-y-2">
        <h3 className="text-sm font-bold text-foreground truncate">{product.name}</h3>
        <div className="flex items-center justify-between">
          <span className="font-black text-base" style={{ color: `hsl(${accentHsl})` }}>
            {product.price}
          </span>
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="w-3 h-3 fill-brand-amber text-brand-amber" />
            ))}
          </div>
        </div>
        {/* Add to cart button */}
        <motion.button
          className="w-full mt-1 py-2 rounded-lg text-xs font-bold text-primary-foreground opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0"
          style={{ background: `hsl(${accentHsl})` }}
          whileTap={{ scale: 0.95 }}
        >
          הוסף לסל
        </motion.button>
      </div>
    </div>
  </motion.div>
);

const IDLE_TIMEOUT = 45_000; // 45 seconds of inactivity
const SCROLL_UP_THRESHOLD = 300; // px scrolled up quickly = intent to leave

const BusinessDemo = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const [widgetOpen, setWidgetOpen] = useState(false);
  const [exitShown, setExitShown] = useState(false);
  const [showExitIntent, setShowExitIntent] = useState(false);
  const [showTip, setShowTip] = useState(false); // disabled tip popup
  const [exitTriggered, setExitTriggered] = useState(false);
  const [exitEntryPoint, setExitEntryPoint] = useState<ExitIntentEntryPoint>("offer");

  // Exit intent detection: mouse leave top, rapid scroll up, idle timeout
  useEffect(() => {
    if (exitTriggered) return;

    let idleTimer: ReturnType<typeof setTimeout>;
    let lastScrollY = window.scrollY;
    let lastScrollTime = Date.now();

    const triggerExit = () => {
      if (exitTriggered) return;
      setExitTriggered(true);
      setShowExitIntent(true);
    };

    // 1. Mouse leaves toward top of viewport (desktop)
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 5) {
        triggerExit();
      }
    };

    // 2. Rapid scroll up — user scrolling back to top quickly (intent to leave)
    const handleScroll = () => {
      const now = Date.now();
      const dy = lastScrollY - window.scrollY; // positive = scrolling up
      const dt = now - lastScrollTime;

      if (dy > SCROLL_UP_THRESHOLD && dt < 500 && window.scrollY < 200) {
        triggerExit();
      }

      lastScrollY = window.scrollY;
      lastScrollTime = now;
    };

    // 3. Idle timeout — no interaction for a while
    const resetIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(triggerExit, IDLE_TIMEOUT);
    };

    // Start idle timer
    resetIdle();

    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mousemove", resetIdle, { passive: true });
    document.addEventListener("touchstart", resetIdle, { passive: true });
    document.addEventListener("click", resetIdle, { passive: true });
    document.addEventListener("keydown", resetIdle, { passive: true });

    return () => {
      clearTimeout(idleTimer);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousemove", resetIdle);
      document.removeEventListener("touchstart", resetIdle);
      document.removeEventListener("click", resetIdle);
      document.removeEventListener("keydown", resetIdle);
    };
  }, [exitTriggered]);

  const isCustom = type === "custom";
  
  // Load custom demo data from localStorage if type is "custom"
  const customDemo = useMemo(() => {
    if (!isCustom) return null;
    try {
      const stored = localStorage.getItem("customDemo");
      if (stored) return JSON.parse(stored);
    } catch {}
    return null;
  }, [isCustom]);

  const businessType = type as BusinessType;
  const flow: ChatFlow | null = isCustom
    ? customDemo?.chatFlow
      ? { ...customDemo.chatFlow, businessType: "custom" as any }
      : null
    : chatFlows[businessType] || null;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!flow) {
    navigate("/");
    return null;
  }

  const content: DemoSiteData = isCustom && customDemo?.siteContent
    ? customDemo.siteContent
    : (demoSiteContent[businessType] || defaultDemoContent);
  const accentHsl = content.accent;
  const glowHsl = content.accentGlow;

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden" dir="rtl">
      {/* Animated background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <motion.div
          className="absolute w-[600px] h-[600px] rounded-full blur-[120px] opacity-[0.07]"
          style={{ background: `hsl(${accentHsl})`, top: "-10%", right: "-10%" }}
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute w-[400px] h-[400px] rounded-full blur-[100px] opacity-[0.05]"
          style={{ background: `hsl(${glowHsl})`, bottom: "10%", left: "-5%" }}
          animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Demo banner - simplified */}
      <motion.div
        className="fixed top-0 left-0 right-0 z-[90] backdrop-blur-xl border-b border-border/30 text-center py-2.5 px-4 text-sm font-bold flex items-center justify-center gap-3"
        style={{
          background: `linear-gradient(135deg, hsl(${accentHsl} / 0.9), hsl(${glowHsl} / 0.85))`,
          color: "hsl(0 0% 100%)",
        }}
        initial={{ y: -60 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
      >
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1 bg-background/20 hover:bg-background/30 px-3 h-7 rounded-full text-xs transition-all backdrop-blur-sm"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">חזרה</span>
        </button>
        <Zap className="w-4 h-4 animate-pulse" />
        <span>זו הדגמה של הצ׳אט החכם באתר עסקי</span>
      </motion.div>

      {/* Tip popup */}
      {showTip && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setShowTip(false)}
        >
          <motion.div
            className="bg-card border border-border rounded-2xl p-6 sm:p-8 max-w-sm mx-4 text-center shadow-2xl"
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25, delay: 0.1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center text-primary-foreground"
              style={{ background: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))` }}
              animate={{ rotate: [0, -5, 5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <X className="w-8 h-8" />
            </motion.div>
            <h3 className="text-xl font-black text-foreground mb-2">רוצה לראות קסם? ✨</h3>
            <p className="text-muted-foreground text-sm mb-5 leading-relaxed">
              לחץ על כפתור ה-<strong className="text-foreground">X</strong> בפינה הימנית העליונה של הדפדפן (או נסה לצאת מהדף) כדי לראות איך הצ׳אט החכם קופץ ומונע נטישה!
            </p>
            <motion.button
              onClick={() => {
                setShowTip(false);
                setShowExitIntent(true);
              }}
              className="w-full py-3 rounded-xl text-primary-foreground font-bold text-sm mb-3"
              style={{ background: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))` }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              🎯 הדגם לי עכשיו!
            </motion.button>
            <button
              onClick={() => setShowTip(false)}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              אני אנסה בעצמי
            </button>
          </motion.div>
        </motion.div>
      )}

      {showExitIntent && (
        <ExitIntentOverlay
          businessType={businessType}
          onStartChat={(entryPoint) => { setExitEntryPoint(entryPoint); setWidgetOpen(true); setExitShown(true); setShowExitIntent(false); }}
          onDismiss={() => setShowExitIntent(false)}
          customFlow={isCustom ? flow : undefined}
          customContent={isCustom ? content : undefined}
        />
      )}
      {exitShown && <ChatWidget businessType={businessType} defaultOpen={true} hideLauncher={true} customFlow={isCustom ? flow : undefined} exitIntentEntry={exitEntryPoint} />}

      {/* Header */}
      <header className="relative pt-14 overflow-hidden">
        {/* Hero gradient bg */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(160deg, hsl(${accentHsl} / 0.15) 0%, transparent 50%), linear-gradient(240deg, hsl(${glowHsl} / 0.08) 0%, transparent 50%)`,
          }}
        />
        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(hsl(0 0% 100%) 1px, transparent 1px), linear-gradient(90deg, hsl(0 0% 100%) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4">
          {/* Nav bar */}
          <div className="py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl"
                style={{
                  background: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))`,
                  boxShadow: `0 4px 20px hsl(${accentHsl} / 0.3)`,
                }}
                whileHover={{ scale: 1.08, rotate: 3 }}
              >
                {flow.businessEmoji}
              </motion.div>
              <span className="text-xl font-black text-foreground tracking-tight">{flow.businessName}</span>
            </div>
            <nav className="hidden sm:flex items-center gap-8 text-sm font-medium text-muted-foreground">
              {["ראשי", "מוצרים", "אודות", "צור קשר"].map((item) => (
                <span key={item} className="hover:text-foreground cursor-pointer transition-colors relative group">
                  {item}
                  <span
                    className="absolute -bottom-1 left-0 w-0 h-0.5 rounded-full group-hover:w-full transition-all duration-300"
                    style={{ background: `hsl(${accentHsl})` }}
                  />
                </span>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <button className="w-10 h-10 rounded-xl bg-card/60 backdrop-blur-sm border border-border/50 flex items-center justify-center hover:bg-card transition-colors">
                <Heart className="w-4 h-4 text-muted-foreground" />
              </button>
              <button className="w-10 h-10 rounded-xl bg-card/60 backdrop-blur-sm border border-border/50 flex items-center justify-center relative hover:bg-card transition-colors">
                <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                <span
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center text-primary-foreground"
                  style={{ background: `hsl(${accentHsl})` }}
                >
                  2
                </span>
              </button>
            </div>
          </div>

          {/* Hero */}
          <div className="py-20 sm:py-28 text-center max-w-3xl mx-auto">
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border/50 bg-card/40 backdrop-blur-sm text-xs font-semibold text-muted-foreground mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: `hsl(${accentHsl})` }} />
              {content.bannerText}
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-6xl lg:text-7xl font-black mb-6 leading-[1.1] tracking-tight"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="text-foreground">{content.heroTitle.split(" ").slice(0, -1).join(" ")} </span>
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))`,
                }}
              >
                {content.heroTitle.split(" ").slice(-1)}
              </span>
            </motion.h1>

            <motion.p
              className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-lg mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              {content.heroSub}
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
            >
              <motion.button
                className="px-8 py-3.5 rounded-xl text-primary-foreground font-bold text-base shadow-lg"
                style={{
                  background: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))`,
                  boxShadow: `0 8px 30px hsl(${accentHsl} / 0.35)`,
                }}
                whileHover={{ scale: 1.04, boxShadow: `0 12px 40px hsl(${accentHsl} / 0.45)` }}
                whileTap={{ scale: 0.97 }}
              >
                <span className="flex items-center gap-2">
                  לכל המוצרים
                  <ChevronLeft className="w-4 h-4" />
                </span>
              </motion.button>
              <button className="px-8 py-3.5 rounded-xl border border-border/60 bg-card/40 backdrop-blur-sm text-foreground font-semibold text-base hover:bg-card transition-colors">
                צור קשר
              </button>
            </motion.div>
          </div>
        </div>
      </header>

      {/* Trust badges - floating glass cards */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 -mt-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {trustBadges.map((badge, i) => (
            <motion.div
              key={badge.text}
              className="flex items-center gap-3 p-4 rounded-2xl bg-card/50 backdrop-blur-xl border border-border/40 hover:border-border transition-all duration-300"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.08 }}
              whileHover={{ y: -2 }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: `hsl(${accentHsl} / 0.12)`,
                  color: `hsl(${accentHsl})`,
                }}
              >
                <badge.icon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-bold text-foreground block">{badge.text}</span>
                <span className="text-[11px] text-muted-foreground">{badge.sub}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Products grid */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-foreground">המוצרים שלנו</h2>
            <p className="text-muted-foreground text-sm mt-1">הפריטים הכי חמים שיש לנו</p>
          </div>
          <button className="text-sm font-semibold flex items-center gap-1 transition-colors" style={{ color: `hsl(${accentHsl})` }}>
            הכל
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
          {content.products.map((product, i) => (
            <ProductCard key={product.name} product={product} index={i} accentHsl={accentHsl} />
          ))}
        </div>
      </section>

      {/* Promo section */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <motion.div
            className="relative rounded-3xl p-8 sm:p-10 overflow-hidden"
            style={{
              background: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))`,
            }}
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.3 }}
          >
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `radial-gradient(circle at 20% 80%, hsl(0 0% 100% / 0.3) 0%, transparent 50%)`,
              }}
            />
            <div className="relative z-10 text-primary-foreground">
              <span className="text-xs font-bold uppercase tracking-widest opacity-80">מבצע מיוחד</span>
              <h3 className="text-3xl font-black mt-2 mb-3">מבצע השבוע!</h3>
              <p className="opacity-80 mb-6 text-sm">הנחות מטורפות על מוצרים נבחרים</p>
              <motion.button
                className="bg-background/20 backdrop-blur-sm text-primary-foreground font-bold px-6 py-2.5 rounded-xl text-sm border border-primary-foreground/20 hover:bg-background/30 transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                לצפייה במבצעים →
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            className="relative rounded-3xl p-8 sm:p-10 bg-card/50 backdrop-blur-xl border border-border/40 overflow-hidden"
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.3 }}
          >
            <div
              className="absolute top-0 right-0 w-40 h-40 rounded-full blur-[60px] opacity-20"
              style={{ background: `hsl(${accentHsl})` }}
            />
            <div className="relative z-10">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">הטבה מיוחדת</span>
              <h3 className="text-3xl font-black text-foreground mt-2 mb-3">משלוח חינם! 🚚</h3>
              <p className="text-muted-foreground mb-6 text-sm">על כל הזמנה – ללא מינימום</p>
              <motion.button
                className="font-bold px-6 py-2.5 rounded-xl text-sm text-primary-foreground"
                style={{
                  background: `linear-gradient(135deg, hsl(${accentHsl}), hsl(${glowHsl}))`,
                  boxShadow: `0 4px 15px hsl(${accentHsl} / 0.3)`,
                }}
                whileTap={{ scale: 0.95 }}
              >
                הזמינו עכשיו →
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/30 bg-card/30 backdrop-blur-sm py-10">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-muted-foreground text-sm mb-2">🎯 זהו אתר הדגמה – הצ׳אט קופץ כשהגולש מנסה לעזוב!</p>
          <p className="text-muted-foreground/60 text-xs">© 2026 {flow.businessName} – כל הזכויות שמורות (הדגמה)</p>
        </div>
      </footer>
    </div>
  );
};

export default BusinessDemo;
