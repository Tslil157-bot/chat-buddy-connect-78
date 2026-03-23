import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, MessageCircle, Code, Rocket, ArrowLeft, ArrowRight, X, Sparkles, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface OnboardingStep {
  icon: React.ElementType;
  title: string;
  description: string;
  detail: string;
  emoji: string;
}

const steps: OnboardingStep[] = [
  {
    icon: Sparkles,
    title: "ברוכים הבאים! 🎉",
    description: "יצרנו לך צ'אט חכם מותאם אישית",
    detail: "סרקנו את האתר שלך וזיהינו את התחום שלך. על בסיס זה, יצרנו צ'אט בוט מותאם שמוכן לעבודה! הצ'אט כבר מחכה לך בדשבורד.",
    emoji: "🤖",
  },
  {
    icon: MessageCircle,
    title: "הצ'אט שלך מוכן",
    description: "תצוגה מקדימה ועריכה בדשבורד",
    detail: "בעמוד 'העסקים שלי' תוכל לראות את הצ'אט, לערוך את תסריט השיחה, לשנות צבעים ולהתאים הכל לסגנון שלך.",
    emoji: "💬",
  },
  {
    icon: Code,
    title: "התקן את הסקריפט באתר",
    description: "שורת קוד אחת — וזה באוויר!",
    detail: "העתק את קוד ההטמעה מעמוד 'הטמעת צ'אט' והדבק אותו באתר שלך. תוך שניות הצ'אט יופיע לגולשים שלך.",
    emoji: "⚡",
  },
  {
    icon: BarChart3,
    title: "לידים נכנסים אוטומטית",
    description: "כל פנייה נשמרת ומוצגת בדשבורד",
    detail: "כשגולש ישאיר פרטים דרך הצ'אט, תקבל התראה ותוכל לראות את כל הלידים בעמוד 'לידים' כולל היסטוריית שיחה מלאה.",
    emoji: "📊",
  },
  {
    icon: Rocket,
    title: "הכל מוכן — בהצלחה!",
    description: "אתה מוכן להתחיל לאסוף לידים",
    detail: "הצ'אט שלך חכם, מותאם אישית ומוכן לפעולה. לכל שאלה — אנחנו כאן. בהצלחה! 🚀",
    emoji: "🎯",
  },
];

interface OnboardingWizardProps {
  onComplete: () => void;
}

const OnboardingWizard = ({ onComplete }: OnboardingWizardProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const navigate = useNavigate();

  const progress = ((currentStep + 1) / steps.length) * 100;
  const step = steps[currentStep];
  const isLast = currentStep === steps.length - 1;

  const goNext = () => {
    if (isLast) {
      onComplete();
      navigate("/dashboard/embed");
    } else {
      setDirection(1);
      setCurrentStep((s) => s + 1);
    }
  };

  const goPrev = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep((s) => s - 1);
    }
  };

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -80 : 80, opacity: 0 }),
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" dir="rtl">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-sm">סיור מודרך</span>
          </div>
          <button onClick={onComplete} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress */}
        <div className="px-5 pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">שלב {currentStep + 1} מתוך {steps.length}</span>
            <span className="text-xs font-medium text-primary">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step content */}
        <div className="px-5 py-6 min-h-[280px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="flex flex-col items-center text-center w-full"
            >
              {/* Icon */}
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-3xl">{step.emoji}</span>
              </div>

              {/* Title */}
              <h2 className="text-xl font-bold text-foreground mb-1">{step.title}</h2>
              <p className="text-sm font-medium text-primary mb-3">{step.description}</p>

              {/* Detail */}
              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">{step.detail}</p>

              {/* Step indicators */}
              <div className="flex gap-1.5 mt-6">
                {steps.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentStep
                        ? "w-6 bg-primary"
                        : i < currentStep
                        ? "w-1.5 bg-primary/50"
                        : "w-1.5 bg-muted"
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between p-4 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={goPrev}
            disabled={currentStep === 0}
            className="gap-1"
          >
            <ArrowRight className="w-4 h-4" />
            הקודם
          </Button>

          <Button
            size="sm"
            onClick={goNext}
            className="gap-1 gradient-cta text-primary-foreground"
          >
            {isLast ? (
              <>
                <Code className="w-4 h-4" />
                קח אותי להטמעה
              </>
            ) : (
              <>
                הבא
                <ArrowLeft className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default OnboardingWizard;
