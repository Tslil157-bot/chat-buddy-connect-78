import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, UserPlus, Store, Paintbrush, MessageSquare, Code, Rocket, CheckCircle2, ChevronDown, ChevronUp, Globe, Smartphone, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import nxtchatLogo from "@/assets/nxtchat-logo.png";

interface StepProps {
  number: number;
  icon: React.ReactNode;
  title: string;
  description: string;
  details: string[];
  tip?: string;
}

const TutorialStep = ({ number, icon, title, description, details, tip }: StepProps) => {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: number * 0.1 }}
      className="relative"
    >
      {/* Connector line */}
      {number < 6 && (
        <div className="absolute right-6 top-[72px] bottom-0 w-0.5 bg-gradient-to-b from-primary/40 to-transparent hidden sm:block" />
      )}
      <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 hover:border-primary/40 transition-colors">
        <div className="flex items-start gap-4" dir="rtl">
          <div className="shrink-0 w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold text-lg shadow-float">
            {number}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-primary">{icon}</span>
              <h3 className="text-lg font-bold text-foreground">{title}</h3>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>

            <button
              onClick={() => setOpen(!open)}
              className="mt-3 flex items-center gap-1 text-xs text-primary hover:underline"
            >
              {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {open ? "הסתר פרטים" : "הצג פרטים"}
            </button>

            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                className="mt-3 space-y-2"
              >
                <ul className="space-y-1.5" dir="rtl">
                  {details.map((d, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                {tip && (
                  <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 text-xs text-primary" dir="rtl">
                    💡 <strong>טיפ:</strong> {tip}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const steps: StepProps[] = [
  {
    number: 1,
    icon: <UserPlus className="w-5 h-5" />,
    title: "הרשמה וכניסה",
    description: "צור חשבון חדש או התחבר לחשבון קיים כדי להתחיל.",
    details: [
      "לחץ על 'התחל תקופת ניסיון' בדף הראשי",
      "הזן שם, אימייל, טלפון וכתובת האתר שלך",
      "בחר חבילה מתאימה (ניסיון חינם ל-30 יום)",
      "אשר את האימייל שנשלח אליך וגש לדשבורד",
    ],
    tip: "אם כבר יש לך חשבון, לחץ על 'דשבורד' בתפריט העליון.",
  },
  {
    number: 2,
    icon: <Store className="w-5 h-5" />,
    title: "הגדרת העסק",
    description: "הזן את פרטי העסק כדי שהצ'אט יתאים בדיוק אליך.",
    details: [
      "בדשבורד, לחץ על העסק שלך או על 'הוסף עסק'",
      "הזן כתובת האתר → המערכת תייבא עיצוב, לוגו וצבעים אוטומטית",
      "הוסף את מספר ה-WhatsApp שלך (לשליחת לידים)",
      "בחר קטגוריה מתאימה (מסעדה, עורך דין, יופי וכד')",
    ],
    tip: "ייבוא אוטומטי חוסך זמן — המערכת מזהה את צבעי האתר, הלוגו וגם מידע בסיסי.",
  },
  {
    number: 3,
    icon: <Paintbrush className="w-5 h-5" />,
    title: "התאמה אישית",
    description: "עדכן צבעים, הודעות פתיחה, הטבות ומבצעים.",
    details: [
      "בלשונית 'הגדרות' — התאם צבע ראשי, משני, רקע וטקסט",
      "ערוך הודעת פתיחה, הודעת נטישה (Exit Intent) ותזכורת",
      "בלשונית 'מבצעים' — הוסף הטבה אחת לפחות (חובה!)",
      "בלשונית 'מאגר ידע' — מלא שירותים, מחירים, שעות פעילות ושאלות נפוצות",
    ],
    tip: "מאגר הידע הוא הבסיס ל-AI — ככל שתמלא יותר, התשובות יהיו מדויקות יותר.",
  },
  {
    number: 4,
    icon: <MessageSquare className="w-5 h-5" />,
    title: "צפייה בתצוגה מקדימה",
    description: "בדוק איך הצ'אט נראה לפני שמטמיעים אותו.",
    details: [
      "בלשונית 'תצוגה מקדימה' — ראה את הצ'אט בדיוק כפי שהלקוח יראה אותו",
      "בדוק את זרימת השיחה, הצבעים, האווטאר והמבצעים",
      "נסה ללחוץ על תשובות ולבדוק שהקישור ל-WhatsApp עובד",
      "חזור ועדכן הגדרות אם צריך, ולחץ 'שמור' לפני ההטמעה",
    ],
  },
  {
    number: 5,
    icon: <Code className="w-5 h-5" />,
    title: "הטמעה באתר",
    description: "העתק שורת קוד אחת והדבק באתר שלך — זה הכל!",
    details: [
      "עבור ל'קוד הטמעה' בתפריט הצדדי",
      "העתק את קוד ה-Script המוכן",
      "הדבק אותו ב-<head> של האתר שלך (או דרך תוסף כמו WPCode)",
      "תומך ב-WordPress, Wix, Shopify, Elementor, קוד מותאם ועוד",
    ],
    tip: "בדף ההטמעה יש מדריכים ספציפיים לכל פלטפורמה עם הוראות צעד-אחר-צעד.",
  },
  {
    number: 6,
    icon: <Rocket className="w-5 h-5" />,
    title: "התחל לקבל לידים!",
    description: "הצ'אט פעיל ומייצר לידים — עקוב אחריהם בדשבורד.",
    details: [
      "כל ליד חדש נשמר אוטומטית בדשבורד תחת 'לידים'",
      "תקבל התראה על כל ליד חדש (אם הוגדר)",
      "צפה בהיסטוריית שיחות, נתונים שנאספו ומקור הליד",
      "ב'סקירה כללית' — עקוב אחרי סטטיסטיקות בזמן אמת",
    ],
    tip: "ודא שהבאנר בדשבורד מראה 'הסקריפט מוטמע ופעיל' בירוק.",
  },
];

const Tutorial = () => {
  const [searchParams] = useSearchParams();
  const isFromSignup = searchParams.get("from") === "signup";
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAddBusinessSignup = user?.user_metadata?.signup_source === "add-business";

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <img src={nxtchatLogo} alt="NXTCHAT" className="h-7" />
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ArrowRight className="w-4 h-4 ml-1" />
            חזרה
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Rocket className="w-4 h-4" />
            מדריך התחלה מהירה
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-foreground mb-3 font-display">
            איך מתחילים עם NXTCHAT?
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto">
            6 שלבים פשוטים להטמעת צ'אט חכם באתר שלך — בלי מתכנת, בלי כאב ראש.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="space-y-4">
          {steps.map((step) => (
            <TutorialStep key={step.number} {...step} />
          ))}
        </div>

        {/* FAQ section */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 bg-card border border-border rounded-2xl p-6"
        >
          <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            שאלות נפוצות
          </h2>
          <div className="space-y-4 text-sm">
            <div>
              <h4 className="font-semibold text-foreground mb-1">האם צריך ידע טכני?</h4>
              <p className="text-muted-foreground">לא! מדובר בהעתקה-הדבקה של שורת קוד אחת. יש מדריכים לכל פלטפורמה.</p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-1">כמה זמן לוקח ההטמעה?</h4>
              <p className="text-muted-foreground">5-10 דקות בלבד, כולל הגדרה ראשונית ומיתוג.</p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-1">האם הצ'אט עובד במובייל?</h4>
              <p className="text-muted-foreground flex items-center gap-1">
                <Smartphone className="w-4 h-4 text-green-500" />
                <Monitor className="w-4 h-4 text-green-500" />
                כן! הצ'אט מותאם לכל מכשיר — מובייל, טאבלט ומחשב.
              </p>
            </div>
            {!isAddBusinessSignup && (
              <div>
                <h4 className="font-semibold text-foreground mb-1">מה קורה אחרי תקופת הניסיון?</h4>
                <p className="text-muted-foreground">תוכל לשדרג לחבילה המתאימה לך. ללא התחייבות, ביטול בכל עת.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* CTA - only show when not coming from signup */}
        {!isFromSignup && !isAddBusinessSignup ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 text-center"
          >
            <Button
              size="lg"
              className="gradient-cta text-primary-foreground h-12 px-8 text-base"
              onClick={() => navigate("/trial-signup")}
            >
              <Rocket className="w-5 h-5 ml-2" />
              התחל עכשיו — ניסיון חינם
            </Button>
            <p className="text-xs text-muted-foreground mt-2">30 יום ניסיון • ללא כרטיס אשראי</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 text-center"
          >
            <Button
              size="lg"
              className="gradient-cta text-primary-foreground h-12 px-8 text-base"
              onClick={() => navigate("/dashboard")}
            >
              <Rocket className="w-5 h-5 ml-2" />
              המשך לדשבורד
            </Button>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Tutorial;
