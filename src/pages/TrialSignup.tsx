import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Rocket, Mail, User, Globe, Loader2, Check, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";

const TrialSignup = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedPlan = searchParams.get("plan");
  const mode = searchParams.get("mode"); // "add-business" => alt copy without trial wording
  const isAddBusiness = mode === "add-business";
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", website: "", password: "", businessName: "" });
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [step, setStep] = useState<"form" | "success">("form");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password.trim() || !form.website.trim() || !form.businessName.trim()) {
      toast.error("נא למלא את כל השדות הנדרשים");
      return;
    }
    if (!agreedToTerms) {
      toast.error("יש לאשר את תנאי השימוש כדי להמשיך");
      return;
    }
    if (form.password.length < 6) {
      toast.error("סיסמה חייבת להכיל לפחות 6 תווים");
      return;
    }

    // Basic URL validation
    let websiteUrl = form.website.trim();
    if (!websiteUrl.startsWith("http://") && !websiteUrl.startsWith("https://")) {
      websiteUrl = "https://" + websiteUrl;
    }

    setLoading(true);
    try {
      // Sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: { display_name: form.name.trim(), business_name: form.businessName.trim(), website: websiteUrl },
        },
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("לא ניתן ליצור משתמש");

      // Check if email already exists:
      // 1. Empty identities = definite duplicate
      // 2. User created_at is older than 60 seconds = existing user (fake success response)
      const isEmptyIdentities = authData.user.identities && authData.user.identities.length === 0;
      const createdAt = new Date(authData.user.created_at).getTime();
      const isOldUser = (Date.now() - createdAt) > 60000;
      
      if (isEmptyIdentities || isOldUser) {
        toast.error("כתובת המייל הזו כבר רשומה במערכת. נסה להתחבר דרך דף ההתחברות.", {
          duration: 6000,
          action: {
            label: "לדף התחברות",
            onClick: () => navigate("/auth"),
          },
        });
        setLoading(false);
        return;
      }

      // Detect business category from website (fire and forget)
      supabase.functions.invoke("detect-business-category", {
        body: { url: websiteUrl, user_id: authData.user.id },
      }).catch(err => console.error("Category detection error:", err));

      // Send welcome onboarding email (fire and forget)
      const publishedUrl = 'https://chat-buddy-connect-78.lovable.app';
      // Fetch the auto-created business to get embed code
      const sendWelcomeEmail = async () => {
        try {
          // Small delay to let the DB trigger create the business
          await new Promise(r => setTimeout(r, 2000));
          const { data: biz } = await supabase
            .from("businesses")
            .select("id")
            .eq("owner_id", authData.user!.id)
            .limit(1)
            .maybeSingle();

          const embedCode = biz
            ? `<script src="${publishedUrl}/widget.js" data-business-id="${biz.id}" defer></script>`
            : '';

          await supabase.functions.invoke("send-transactional-email", {
            body: {
              templateName: "welcome-onboarding",
              recipientEmail: form.email.trim(),
              idempotencyKey: `welcome-${authData.user!.id}`,
              templateData: {
                customerName: form.name.trim(),
                businessName: form.businessName.trim(),
                email: form.email.trim(),
                password: form.password,
                embedCode,
              },
            },
          });
        } catch (e) {
          console.error("Welcome email error:", e);
        }
      };
      sendWelcomeEmail();

      setStep("success");
      toast.success("נרשמת בהצלחה! בדוק/י את המייל לאימות החשבון 📬");
    } catch (err: any) {
      toast.error(err.message || "שגיאה בהרשמה");
    } finally {
      setLoading(false);
    }
  };

  if (step === "success") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8" dir="rtl">
        <div className="fixed inset-0 gradient-hero pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 max-w-lg w-full text-center"
        >
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6 shadow-float">
            <Rocket className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-black text-foreground mb-2 font-display">ההרשמה הושלמה! 🎉</h1>
          <p className="text-muted-foreground mb-6">הכל מוכן — בואו נתחיל בכמה צעדים פשוטים</p>

          <div className="glass-strong rounded-2xl p-5 mb-6 text-right space-y-4">
            {[
              { num: "1", icon: null, title: "אמת/י את המייל שלך 📬", desc: <>שלחנו מייל אימות ל-<span className="text-primary font-bold" dir="ltr">{form.email}</span>. לחץ/י על הלינק באימייל כדי לאשר.</> },
              { num: "2", icon: null, title: "התחבר/י לדשבורד 🖥️", desc: "אחרי האימות, היכנס/י לדשבורד עם המייל והסיסמה שבחרת." },
              { num: "3", icon: null, title: "הצ׳אט כבר מוכן! 🤖", desc: "המערכת סרקה את האתר שלך וזיהתה את תחום העסק. צ׳אט מותאם אישית כבר מחכה לך בדשבורד — הכל אוטומטי!" },
              { num: "4", icon: null, title: "התקן/י את הסקריפט באתר 🔌", desc: "בדשבורד תמצא/י קוד הטמעה פשוט — פשוט העתק/י והדבק/י אותו באתר שלך. תוך דקה הצ׳אט יהיה פעיל!" },
              { num: null, icon: <Check className="w-4 h-4 text-primary" />, title: "זהו! הלידים מתחילים לזרום 🚀", desc: "מרגע שהסקריפט באתר — כל גולש יקבל צ׳אט חכם שמוביל אותו לוואטסאפ שלך." },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.25, duration: 0.4, ease: "easeOut" }}
                className="flex items-start gap-3"
              >
                <div className={`w-8 h-8 rounded-full ${item.num ? "gradient-primary" : "bg-accent/30"} flex items-center justify-center shrink-0 mt-0.5`}>
                  {item.num ? <span className="text-primary-foreground font-bold text-sm">{item.num}</span> : item.icon}
                </div>
                <div>
                  <p className="font-bold text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => navigate("/auth")}
              className="w-full gradient-cta text-primary-foreground font-bold py-3"
            >
              ✅ אימתתי — קח אותי לדשבורד
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/tutorial?from=signup")}
              className="w-full"
            >
              📖 מדריך הטמעה מלא
            </Button>
            {!isAddBusiness && (
              <Button
                variant="ghost"
                onClick={() => navigate("/")}
                className="w-full text-muted-foreground"
              >
                חזרה לדף הבית
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4" dir="rtl">
      <div className="fixed inset-0 gradient-hero pointer-events-none" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-md w-full"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-5 shadow-float">
            <Rocket className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-black text-foreground mb-2 font-display">
            {isAddBusiness ? "הוסף עסק להפעלת צ׳אט באתר" : "התחל חינם ל-30 יום"}
          </h1>
          {selectedPlan && !isAddBusiness && (
            <p className="text-primary font-bold text-lg mb-1">
              חבילת {selectedPlan}
            </p>
          )}
          <p className="text-muted-foreground">
            {isAddBusiness
              ? "מלא/י את הפרטים והצ׳אט החכם יוטמע באתר תוך דקות"
              : "ללא כרטיס אשראי • ללא התחייבות • גישה מלאה"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass-strong rounded-2xl p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-foreground flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              שם מלא *
            </label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="ישראל ישראלי"
              required
              className="bg-secondary border-border"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-foreground flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" />
              שם העסק *
            </label>
            <Input
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              placeholder="לדוגמה: סטודיו לעיצוב גרפי"
              required
              className="bg-secondary border-border"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-foreground flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" />
              אימייל *
            </label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="email@example.com"
              required
              dir="ltr"
              className="bg-secondary border-border"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-foreground flex items-center gap-2">
              🔒 סיסמה *
            </label>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="לפחות 6 תווים"
              required
              minLength={6}
              dir="ltr"
              className="bg-secondary border-border"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-foreground flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              כתובת אתר *
            </label>
            <Input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://www.example.com"
              required
              dir="ltr"
              className="bg-secondary border-border"
            />
          </div>

          <div className="flex items-start gap-2.5 pt-1">
            <Checkbox
              id="terms"
              checked={agreedToTerms}
              onCheckedChange={(checked) => setAgreedToTerms(checked === true)}
              className="mt-0.5"
            />
            <label htmlFor="terms" className="text-xs text-muted-foreground cursor-pointer leading-relaxed">
              קראתי ואני מסכים/ה ל
              <a href="/terms" target="_blank" className="text-primary hover:underline font-medium mx-1">
                תנאי השימוש והתקנון
              </a>
              של NxtChat
            </label>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full gradient-cta text-primary-foreground font-bold py-3 text-base shadow-float hover:shadow-glow transition-all"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                נרשם...
              </span>
            ) : (
              isAddBusiness ? "➕ הוסף עסק והפעל צ׳אט" : "🚀 הקם עסק והתחל בחינם"
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center pt-2">
            לשאלות ותמיכה: <a href="mailto:support@chat.nxtpro-ai.com" className="text-primary hover:underline">support@chat.nxtpro-ai.com</a>
          </p>
        </form>

        {!isAddBusiness && (
          <div className="text-center mt-4">
            <button onClick={() => navigate("/")} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              ← חזרה לדף הבית
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default TrialSignup;
