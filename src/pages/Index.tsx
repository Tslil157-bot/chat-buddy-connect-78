import { Sparkles, Zap, MessageSquare, MousePointerClick, MousePointer, ArrowLeft, Shield, Palette, BarChart3, Globe, Bot, Clock, Smartphone, UserCheck, Code, Eye, Bell, Download, Rocket, Volume2, VolumeX, Search, Loader2, Wand2, Sun, Moon } from "lucide-react";
import PricingSection from "@/components/PricingSection";
import { motion, useInView } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { useCategories } from "@/hooks/useCategories";
import { avatarMap } from "@/components/chat/CategoryAvatar";
import nxchatLogo from "@/assets/nxtchat-logo.png";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Avatars to showcase (pick a few representative ones)
const showcaseAvatars = ["restaurant", "lawyer", "dental", "realestate", "beauty", "gym", "pets", "travel"];

const stats = [
  { value: "95%", label: "שיעור מענה", icon: UserCheck },
  { value: "3x", label: "יותר לידים", icon: BarChart3 },
  { value: "24/7", label: "זמינות מלאה", icon: Clock },
  { value: "30s", label: "זמן תגובה", icon: Zap },
];

const mainFeatures = [
  { icon: MousePointerClick, title: "ללא הקלדה", desc: "הלקוח רק לוחץ על תשובות מוכנות – בלי להקליד מילה. חוויה חלקה שמובילה לסגירה.", color: "262 83% 58%" },
  { icon: Zap, title: "מענה מיידי 24/7", desc: "תגובה אוטומטית בכל שעה. גם ב-3 בלילה הצ׳אט עובד ומייצר לידים.", color: "185 96% 55%" },
  { icon: MessageSquare, title: "סגירה ב-WhatsApp", desc: "מעביר את הליד ישירות לוואטסאפ שלך עם סיכום מלא של השיחה.", color: "142 71% 45%" },
  { icon: MousePointer, title: "זיהוי נטישה חכם", desc: "מזהה כשהגולש עומד לעזוב ומפעיל פופאפ מכירתי ממותג שמחזיר אותו.", color: "330 80% 60%" },
  { icon: Bot, title: "אווטאר אנושי לכל תחום", desc: "שף למסעדה, עורך דין למשרד, מעצבת ליופי – דמות שמרגישה אמיתית.", color: "38 92% 50%" },
  { icon: Palette, title: "מיתוג אוטומטי מהאתר", desc: "המערכת סורקת את האתר שלך ומייבאת צבעים, לוגו ועיצוב בקליק.", color: "285 80% 50%" },
];

const advancedFeatures = [
  { icon: Globe, title: "התקנה בשורה אחת", desc: "שורת קוד אחת – והצ׳אט באוויר. עובד עם WordPress, Wix, Shopify ועוד." },
  { icon: Sparkles, title: "AI שמזהה את התחום", desc: "המערכת מזהה אוטומטית את סוג העסק ויוצרת צ׳אט מותאם." },
  { icon: BarChart3, title: "ניהול לידים מתקדם", desc: "דשבורד עם כל הלידים, היסטוריית שיחות וייצוא ל-CSV." },
  { icon: Bell, title: "התראות בזמן אמת", desc: "קבל התראה על כל ליד חדש ישירות למייל." },
  { icon: Eye, title: "תצוגה מקדימה חיה", desc: "ערוך את הצ׳אט וראה שינויים בזמן אמת." },
  { icon: Smartphone, title: "רספונסיבי מושלם", desc: "נראה מעולה בכל מכשיר – מובייל, טאבלט ודסקטופ." },
];

const howItWorks = [
  { step: "1", title: "נרשמים ומזינים את האתר", desc: "המערכת סורקת את האתר, מזהה את התחום ויוצרת צ׳אט מותאם אוטומטית.", icon: Rocket },
  { step: "2", title: "מתאימים ומעצבים", desc: "עורכים את שלבי השיחה, בוחרים אווטאר, ומתאימים צבעים ומיתוג.", icon: Palette },
  { step: "3", title: "מדביקים קוד ומתחילים", desc: "שורת קוד אחת באתר – והצ׳אט החכם מתחיל לייצר לידים.", icon: Code },
];

const VideoWithSound = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMuted, setIsMuted] = useState(true);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        if (next) {
          audioRef.current.pause();
        } else {
          audioRef.current.currentTime = videoRef.current?.currentTime || 0;
          audioRef.current.play().catch(() => {});
        }
      }
      return next;
    });
  }, []);

  return (
    <motion.div
      className="rounded-xl sm:rounded-2xl overflow-hidden border border-border shadow-float relative group mx-0"
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.1 }}
    >
      <video
        ref={videoRef}
        src="/chatflow-sales.mp4?v=5"
        autoPlay
        muted
        loop
        playsInline
        className="w-full aspect-video object-contain bg-black"
      />
    </motion.div>
  );
};

const Index = () => {
  const navigate = useNavigate();
  const { categories: dbCategories, loading } = useCategories();
  const [activeCategory, setActiveCategory] = useState("הכל");
  const [hoveredAvatar, setHoveredAvatar] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [generatingDemo, setGeneratingDemo] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "dark";
    return (localStorage.getItem("nxtchat-theme") as "light" | "dark") || "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") root.classList.add("light");
    else root.classList.remove("light");
    localStorage.setItem("nxtchat-theme", theme);
    return () => {
      // Cleanup: revert to dark when leaving the page
      root.classList.remove("light");
    };
  }, [theme]);

  const generateCustomDemo = async () => {
    if (!searchQuery.trim() || generatingDemo) return;
    setGeneratingDemo(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-custom-demo", {
        body: { businessName: searchQuery.trim() },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      
      // Store generated demo in localStorage
      localStorage.setItem("customDemo", JSON.stringify(data));
      navigate("/demo/custom");
    } catch (e: any) {
      console.error("Failed to generate demo:", e);
      toast.error("שגיאה ביצירת הדמו, נסה שוב");
    } finally {
      setGeneratingDemo(false);
    }
  };

  const featuresRef = useRef(null);
  const avatarsRef = useRef(null);
  const howRef = useRef(null);
  const featuresInView = useInView(featuresRef, { once: true, margin: "-50px" });
  const avatarsInView = useInView(avatarsRef, { once: true, margin: "-50px" });
  const howInView = useInView(howRef, { once: true, margin: "-50px" });

  const groupNames = useMemo(() => {
    const groups = [...new Set(dbCategories.map(c => c.group_name))];
    return ["הכל", ...groups];
  }, [dbCategories]);

  const filteredTypes = useMemo(() => {
    let results = activeCategory === "הכל"
      ? dbCategories
      : dbCategories.filter((b) => b.group_name === activeCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      results = results.filter((b) =>
        b.label.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.value.toLowerCase().includes(q)
      );
    }
    return results;
  }, [dbCategories, activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden" dir="rtl">
      {/* Background effects */}
      <div className="fixed inset-0 gradient-hero pointer-events-none" />
      <div className="fixed top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="fixed bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-pink/5 blur-[100px] pointer-events-none animate-pulse-glow" style={{ animationDelay: "1s" }} />

      {/* Theme toggle */}
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="fixed top-4 left-4 z-50 w-11 h-11 rounded-full glass-strong flex items-center justify-center hover:scale-110 transition-transform glow-ring"
        aria-label={theme === "dark" ? "מצב בהיר" : "מצב כהה"}
      >
        {theme === "dark" ? <Sun className="w-5 h-5 text-foreground" /> : <Moon className="w-5 h-5 text-foreground" />}
      </button>

      {/* ═══════ HERO ═══════ */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-2 pb-8 text-center">
        {/* Logo */}
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="-my-4 sm:-my-6 md:-my-8">
          {theme === "light" ? (
            <div className="inline-block px-8 py-4 rounded-3xl bg-gradient-to-br from-slate-900 to-purple-900 shadow-2xl">
              <img src={nxchatLogo} alt="NXTCHAT" className="h-32 sm:h-44 md:h-56 mx-auto" />
            </div>
          ) : (
            <img src={nxchatLogo} alt="NXTCHAT" className="h-36 sm:h-52 md:h-64 mx-auto drop-shadow-[0_0_50px_hsl(262,83%,58%,0.4)]" />
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full glass text-base font-bold mb-8 glow-ring">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="text-foreground">הצ׳אט בוט החכם שמגדיל מכירות</span>
          </div>
        </motion.div>

        <motion.h1
          className="text-4xl sm:text-6xl lg:text-7xl font-black mb-7 leading-[1.1] tracking-tight font-display"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
        >
          <span className="text-foreground">גלה למה לקוחות עוזבים</span>
          <br />
          <span className="text-foreground">את האתר שלך — </span>
          <span className="text-gradient">והפוך אותם לפניות</span>
        </motion.h1>

        <motion.p
          className="text-muted-foreground text-base sm:text-xl max-w-3xl mx-auto mb-10 leading-relaxed font-medium"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
        >
          הצ׳אט מזהה מתי משתמש עומד לעזוב, שואל את השאלות הנכונות ואוסף מידע אמיתי
          <br className="hidden sm:block" />
          — כדי שתדע בדיוק <strong className="text-foreground">מה מונע ממנו להשאיר פרטים</strong>
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
        >
          <div className="flex flex-col items-center">
            <a
              href="#pricing"
              className="px-8 py-4 rounded-2xl gradient-cta text-primary-foreground font-bold text-lg shadow-float hover:shadow-glow hover:scale-[1.03] transition-all duration-300 flex items-center gap-2"
            >
              <Rocket className="w-5 h-5" />
              התחל/י 30 יום חינם
            </a>
            <p className="text-xs text-muted-foreground mt-2 font-medium">מבצע השקה • ללא כרטיס אשראי • הפעלה תוך 2 דקות</p>
          </div>
          <a
            href="#demos"
            className="px-8 py-4 rounded-2xl glass text-foreground font-bold text-lg hover:glass-strong transition-all duration-300 flex items-center gap-2"
          >
            <Eye className="w-5 h-5" />
            צפה בהדגמה חיה
          </a>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 max-w-2xl mx-auto mb-10"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}
        >
          {stats.map((s) => (
            <div key={s.label} className="p-5 rounded-2xl glass-strong text-center group hover:glow-ring transition-all duration-300">
              <s.icon className="w-5 h-5 text-primary mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <div className="text-3xl sm:text-4xl font-black text-gradient font-display">{s.value}</div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1 font-medium">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ═══════ DIFFERENTIATION BANNER ═══════ */}
      <motion.section
        className="relative z-10 max-w-3xl mx-auto px-4 py-6"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className="p-6 rounded-2xl glass-strong border border-primary/30 text-center glow-ring">
          <p className="text-lg sm:text-2xl font-black text-foreground">
            לא עוד צ׳אט — <span className="text-gradient">מערכת שמראה לך איפה ולמה אתה מאבד לקוחות</span>
          </p>
        </div>
      </motion.section>

      {/* ═══════ REINFORCEMENT ═══════ */}
      <motion.p
        className="relative z-10 text-center text-base sm:text-lg font-bold text-primary max-w-2xl mx-auto px-4 py-4"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        "תפסיק לנחש — תתחיל לדעת"
      </motion.p>

      {/* ═══════ 3-STEP VALUE PROCESS ═══════ */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 py-8 sm:py-16">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl sm:text-5xl font-black mb-4 font-display">
            <span className="text-foreground">איך זה </span>
            <span className="text-gradient">עובד בפועל?</span>
          </h2>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            { step: "1", icon: Eye, title: "מזהה נטישה בזמן אמת", desc: "המערכת מזהה כשגולש עומד לעזוב את האתר — ומפעילה את הצ׳אט ברגע הנכון." },
            { step: "2", icon: MessageSquare, title: "שואל למה הוא עוזב", desc: "שאלות ממוקדות שחושפות את הסיבה האמיתית — מחיר? חוסר מידע? היסוס?" },
            { step: "3", icon: BarChart3, title: "תובנות שמביאות פניות", desc: "מקבל דאטה אמיתי על מה מונע מלקוחות להשאיר פרטים — ומשפר את ההצעה." },
          ].map((item, i) => (
            <motion.div
              key={item.step}
              className="relative flex flex-col items-center text-center p-6 rounded-2xl glass-strong"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
            >
              <div className="w-12 h-12 rounded-full gradient-cta flex items-center justify-center text-primary-foreground font-black text-lg mb-4 shadow-float">
                {item.step}
              </div>
              <item.icon className="w-6 h-6 text-primary mb-3" />
              <h3 className="text-base font-extrabold text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════ SOCIAL PROOF EXAMPLE ═══════ */}
      <motion.section
        className="relative z-10 max-w-3xl mx-auto px-4 py-10"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className="p-6 rounded-2xl glass-strong border border-border text-center">
          <p className="text-sm text-muted-foreground mb-3 font-bold">📊 דוגמה אמיתית</p>
          <p className="text-base sm:text-lg text-foreground leading-relaxed">
            משתמש כתב: <strong className="text-primary">"יקר לי"</strong> → בעל האתר שינה את ההצעה → 
            <strong className="text-gradient"> עלייה של 40% בפניות</strong>
          </p>
        </div>
      </motion.section>

      {/* ═══════ REINFORCEMENT 2 ═══════ */}
      <motion.p
        className="relative z-10 text-center text-base sm:text-lg font-bold text-primary max-w-2xl mx-auto px-4 py-4"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        "הפוך נטישות להזדמנויות"
      </motion.p>

      {/* ═══════ VIDEO SECTION ═══════ */}
      <section className="relative z-10 max-w-5xl mx-auto px-2 sm:px-4 py-10 sm:py-16">
        <motion.div
          className="text-center mb-6 sm:mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-foreground mb-3">
            🎬 ראה איך זה עובד
          </h2>
          <p className="text-muted-foreground text-sm sm:text-lg">צפה בסרטון קצר שמראה למה עסקים בוחרים ב-NXTCHAT</p>
        </motion.div>
        <VideoWithSound />
        {/* CTA after video */}
        <motion.div
          className="text-center mt-8"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <a
            href="#pricing"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl gradient-cta text-primary-foreground font-bold text-lg shadow-float hover:shadow-glow hover:scale-[1.03] transition-all duration-300"
          >
            <Rocket className="w-5 h-5" />
            אני רוצה את זה — התחל חינם
          </a>
          <p className="text-xs text-muted-foreground mt-2">30 יום ניסיון • ללא כרטיס אשראי</p>
        </motion.div>
      </section>

      {/* ═══════ AVATAR SHOWCASE ═══════ */}
      <section ref={avatarsRef} className="relative z-10 max-w-5xl mx-auto px-4 py-20">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={avatarsInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-bold mb-4">
            <Bot className="w-4 h-4 text-primary" />
            חדש!
          </div>
          <h2 className="text-3xl sm:text-5xl font-black mb-4 font-display">
            <span className="text-foreground">אווטאר אנושי </span>
            <span className="text-gradient">לכל תחום</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            הלקוח מרגיש שהוא מדבר עם בן אדם אמיתי — שף למסעדה, עורך דין למשפטים, רופאת שיניים למרפאה
          </p>
        </motion.div>

        {/* Animated avatar gallery */}
        <div className="flex flex-wrap justify-center gap-5 sm:gap-7">
          {showcaseAvatars.map((key, i) => (
            <motion.div
              key={key}
              className="relative group cursor-pointer"
              initial={{ opacity: 0, y: 40, scale: 0.8 }}
              animate={avatarsInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08, type: "spring", stiffness: 200 }}
              onMouseEnter={() => setHoveredAvatar(key)}
              onMouseLeave={() => setHoveredAvatar(null)}
            >
              <motion.div
                className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden border-2 border-border transition-all duration-300 group-hover:border-primary group-hover:shadow-float"
                animate={hoveredAvatar === key ? { scale: 1.15, y: -8 } : { scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <img src={avatarMap[key]} alt={key} className="w-full h-full object-cover" />
              </motion.div>
              {/* Glow effect */}
              <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ boxShadow: "0 0 30px hsl(262 83% 58% / 0.4)" }} />
              {/* Speech bubble on hover */}
              <motion.div
                className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl glass-strong text-[11px] font-bold text-foreground whitespace-nowrap pointer-events-none"
                initial={{ opacity: 0, y: 5, scale: 0.8 }}
                animate={hoveredAvatar === key ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 5, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                {key === "restaurant" && "👨‍🍳 שף"}
                {key === "lawyer" && "⚖️ עורך דין"}
                {key === "dental" && "🦷 רופאת שיניים"}
                {key === "realestate" && "🏠 סוכנת נדל״ן"}
                {key === "beauty" && "💅 קוסמטיקאית"}
                {key === "gym" && "💪 מאמנת"}
                {key === "pets" && "🐾 חנות חיות"}
                {key === "travel" && "✈️ סוכנת נסיעות"}
              </motion.div>
            </motion.div>
          ))}
        </div>

        <motion.p
          className="text-center text-sm text-muted-foreground mt-8"
          initial={{ opacity: 0 }}
          animate={avatarsInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8 }}
        >
          + עוד עשרות תחומים — המערכת מזהה את העסק שלך ומתאימה אווטאר אוטומטית
        </motion.p>
      </section>

      {/* ═══════ MAIN FEATURES ═══════ */}
      <section ref={featuresRef} className="relative z-10 max-w-5xl mx-auto px-4 py-20">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 30 }}
          animate={featuresInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl sm:text-5xl font-black mb-4 font-display">
            <span className="text-foreground">הכל כלול. </span>
            <span className="text-gradient">הכל אוטומטי.</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            כל מה שעסק צריך כדי להפוך גולשים ללקוחות — בחבילה אחת
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {mainFeatures.map((f, i) => (
            <motion.div
              key={f.title}
              className="group relative p-6 rounded-2xl glass-strong hover:glow-ring transition-all duration-500 overflow-hidden"
              initial={{ opacity: 0, y: 30 }}
              animate={featuresInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -4, transition: { duration: 0.25 } }}
            >
              {/* Corner glow on hover */}
              <div
                className="absolute top-0 right-0 w-32 h-32 rounded-full blur-[50px] opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none"
                style={{ background: `hsl(${f.color})` }}
              />
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:shadow-float"
                style={{ background: `hsl(${f.color} / 0.15)` }}
              >
                <f.icon className="w-7 h-7" style={{ color: `hsl(${f.color})` }} />
              </div>
              <h3 className="text-lg font-extrabold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* CTA after features */}
        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-lg font-bold text-foreground mb-4">כל זה כלול בכל החבילות 👇</p>
          <a
            href="#pricing"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl gradient-cta text-primary-foreground font-bold text-base shadow-float hover:shadow-glow hover:scale-[1.03] transition-all duration-300"
          >
            <Sparkles className="w-5 h-5" />
            התחל/י 30 יום חינם
          </a>
        </motion.div>
      </section>

      {/* ═══════ HOW IT WORKS ═══════ */}
      <section ref={howRef} className="relative z-10 max-w-4xl mx-auto px-4 py-20">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 30 }}
          animate={howInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl sm:text-5xl font-black mb-4 font-display">
            <span className="text-foreground">3 צעדים </span>
            <span className="text-gradient">וזה באוויר</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            מההרשמה ועד הצ׳אט הראשון — פחות מ-5 דקות
          </p>
        </motion.div>

        <div className="relative">
          {/* Connecting line */}
          <div className="hidden sm:block absolute top-1/2 right-0 left-0 h-px bg-gradient-to-l from-transparent via-primary/30 to-transparent -translate-y-1/2" />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {howItWorks.map((item, i) => (
              <motion.div
                key={item.step}
                className="relative flex flex-col items-center text-center p-6 rounded-2xl glass-strong"
                initial={{ opacity: 0, y: 30 }}
                animate={howInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              >
                <div className="w-12 h-12 rounded-full gradient-cta flex items-center justify-center text-primary-foreground font-black text-lg mb-4 shadow-float">
                  {item.step}
                </div>
                <item.icon className="w-6 h-6 text-primary mb-3" />
                <h3 className="text-base font-extrabold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ ADVANCED FEATURES GRID ═══════ */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 py-16">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl sm:text-5xl font-black mb-4 font-display">
            <span className="text-foreground">ועוד </span>
            <span className="text-gradient">המון יתרונות</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {advancedFeatures.map((f, i) => (
            <motion.div
              key={f.title}
              className="flex items-start gap-4 p-5 rounded-2xl glass hover:glass-strong hover:glow-ring transition-all duration-300 group"
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-foreground mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════ URGENCY CTA BANNER ═══════ */}
      <motion.section
        className="relative z-10 max-w-3xl mx-auto px-4 py-8"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="p-6 sm:p-8 rounded-2xl gradient-cta text-center shadow-float">
          <p className="text-xl sm:text-2xl font-black text-primary-foreground mb-2">
            ⏰ כל דקה שעוברת — לקוחות עוזבים בלי להשאיר פרטים
          </p>
          <p className="text-primary-foreground/80 text-sm mb-5">
            התחל היום וקבל חודש ראשון חינם + הנחה ל-3 חודשים
          </p>
          <a
            href="#pricing"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-background text-foreground font-bold text-base hover:bg-accent transition-all duration-300"
          >
            <Rocket className="w-5 h-5" />
            התחל חינם עכשיו
          </a>
        </div>
      </motion.section>

      {/* ═══════ REINFORCEMENT 3 ═══════ */}
      <motion.p
        className="relative z-10 text-center text-base sm:text-lg font-bold text-primary max-w-2xl mx-auto px-4 py-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        "דאטה אמיתי במקום השערות"
      </motion.p>

      {/* ═══════ EXIT INTENT CTA ═══════ */}
      <motion.div
        className="relative z-10 max-w-lg mx-auto px-4 mb-8"
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="p-5 rounded-2xl glass-strong border border-primary/20 text-center">
          <div className="flex items-center gap-3 justify-center mb-2">
            <MousePointer className="w-5 h-5 text-primary" />
            <p className="text-base font-bold text-foreground">
              🚀 רוצה לחוות את זה?
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            בחר/י תחום למטה כדי לראות דמו חי של הצ׳אט החכם עם זיהוי נטישה
          </p>
        </div>
      </motion.div>

      {/* ═══════ PRICING ═══════ */}
      <PricingSection />

      {/* ═══════ DEMO GRID ═══════ */}
      <div id="demos" className="relative z-10 max-w-5xl mx-auto px-4 pb-20">
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl sm:text-5xl font-black mb-4 font-display">
            <span className="text-foreground">נסה את הצ׳אט </span>
            <span className="text-gradient">בתחום שלך</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-6">לחץ על התחום שלך לחוויה אמיתית</p>

          {/* Search input */}
          <div className="relative max-w-sm mx-auto">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="חפש תחום..."
              className="w-full pr-11 pl-4 py-3 rounded-xl glass-strong border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all bg-transparent"
            />
          </div>
        </motion.div>

        {/* Category tabs */}
        <motion.div
          className="flex gap-1.5 overflow-x-auto pb-4 mb-5 scrollbar-none justify-start sm:justify-center"
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
        >
          {groupNames.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 flex-shrink-0 ${
                activeCategory === cat
                  ? "gradient-cta text-primary-foreground shadow-float"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Business cards grid */}
        <motion.div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3" layout>
          {filteredTypes.map((biz, i) => (
            <motion.button
              key={biz.id}
              onClick={() => navigate(`/demo/${biz.value}`)}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: i * 0.02 }}
              className="group relative flex flex-col items-center gap-2.5 p-4 sm:p-5 rounded-2xl transition-all duration-300 glass hover:glass-strong hover:glow-ring hover:scale-[1.03] hover:shadow-card-hover"
            >
              {/* Show avatar if available, else emoji */}
              {avatarMap[biz.value] ? (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden transition-all duration-300 group-hover:scale-110 group-hover:shadow-float border border-border group-hover:border-primary/50">
                  <img src={avatarMap[biz.value]} alt={biz.label} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl transition-all duration-300 bg-secondary group-hover:gradient-primary group-hover:shadow-float group-hover:scale-110">
                  {biz.emoji}
                </div>
              )}
              <div className="text-center">
                <span className="text-sm font-bold text-foreground block">{biz.label}</span>
                <span className="text-[11px] text-muted-foreground leading-tight">{biz.description}</span>
              </div>
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ background: "radial-gradient(circle at 50% 0%, hsl(262 83% 58% / 0.08) 0%, transparent 70%)" }} />
              <ArrowLeft className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-[-4px] absolute bottom-3 left-3" />
            </motion.button>
          ))}
        </motion.div>

        {/* Empty state - generate custom demo */}
        {filteredTypes.length === 0 && searchQuery.trim() && (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="p-8 rounded-2xl glass-strong border border-primary/20 max-w-md mx-auto">
              <Wand2 className="w-10 h-10 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-black text-foreground mb-2">
                לא מצאנו את התחום "{searchQuery}"
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                אבל אנחנו יכולים ליצור לך דמו מותאם אישית עכשיו! 🚀
              </p>
              <button
                onClick={generateCustomDemo}
                disabled={generatingDemo}
                className="px-6 py-3 rounded-xl gradient-cta text-primary-foreground font-bold text-sm shadow-float hover:shadow-glow hover:scale-[1.02] transition-all duration-300 flex items-center gap-2 mx-auto disabled:opacity-70"
              >
                {generatingDemo ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    יוצר דמו מותאם...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    צור לי דמו עכשיו!
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {/* CTA after demos */}
        <motion.div
          className="text-center mt-12 p-6 rounded-2xl glass-strong border border-primary/20"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-lg font-bold text-foreground mb-1">אהבת את מה שראית? 🎯</p>
          <p className="text-sm text-muted-foreground mb-4">הצ׳אט הזה יכול לעבוד בדיוק ככה — באתר שלך</p>
          <a
            href="#pricing"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl gradient-cta text-primary-foreground font-bold text-lg shadow-float hover:shadow-glow hover:scale-[1.03] transition-all duration-300"
          >
            <Rocket className="w-5 h-5" />
            התחל חינם עכשיו
          </a>
        </motion.div>
      </div>

      {/* ═══════ STRONG CLOSING STATEMENT ═══════ */}
      <motion.section
        className="relative z-10 max-w-3xl mx-auto px-4 py-10 text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="p-8 rounded-2xl glass-strong border border-primary/20">
          <p className="text-xl sm:text-2xl font-black text-foreground leading-relaxed">
            עסקים לא מאבדים לקוחות — <span className="text-gradient">הם פשוט לא יודעים למה הם עוזבים</span>
          </p>
        </div>
      </motion.section>

      {/* ═══════ FINAL CTA ═══════ */}
      <section className="relative z-10 max-w-3xl mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl sm:text-5xl font-black mb-6 font-display">
            <span className="text-foreground">מוכן להגדיל </span>
            <span className="text-gradient">את המכירות?</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-lg mx-auto">
            הצטרף לעסקים שכבר מייצרים לידים 24/7 עם הצ׳אט החכם שלנו
          </p>
          <a
            href="#pricing"
            className="px-10 py-5 rounded-2xl gradient-cta text-primary-foreground font-black text-xl shadow-float hover:shadow-glow hover:scale-[1.03] transition-all duration-300 flex items-center gap-3 mx-auto"
          >
            <Rocket className="w-6 h-6" />
            התחל חינם עכשיו — 30 יום ניסיון
          </a>
          <p className="text-xs text-muted-foreground mt-3 font-medium">
            ללא כרטיס אשראי • הפעלה תוך 2 דקות • ביטול בכל עת
          </p>
        </motion.div>
      </section>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="relative z-10 border-t border-border py-8 mt-4">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} NxtPro AI — כל הזכויות שמורות</p>
          <div className="flex items-center gap-6">
            <Link to="/tutorial" className="hover:text-foreground transition-colors">מדריך הטמעה</Link>
            <Link to="/terms" className="hover:text-foreground transition-colors">תנאי שימוש</Link>
            <Link to="/accessibility" className="hover:text-foreground transition-colors">הצהרת נגישות</Link>
            <a href="mailto:support@chat.nxtpro-ai.com" className="hover:text-foreground transition-colors">צור קשר</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
