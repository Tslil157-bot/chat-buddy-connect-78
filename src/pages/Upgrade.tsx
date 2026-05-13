import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";
import { Check, Sparkles, Zap, Crown, CreditCard, ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const STRIPE_TIERS = {
  basic: {
    monthly: { price_id: "price_1TMLOwFzAtsPH5R3K8FAQb5E", product_id: "prod_UL1Rk8P5lHSnch" },
    yearly: { price_id: "price_1TM0EsFzAtsPH5R3aJ15WyOV", product_id: "prod_UKfainsnYA0Wje" },
  },
  pro: {
    monthly: { price_id: "price_1TMLQfFzAtsPH5R3cKWZiLcz", product_id: "prod_UL1Ts6JlQGhcob" },
    yearly: { price_id: "price_1TM0FaFzAtsPH5R3mFr1wQys", product_id: "prod_UKfaJZ3Lu2G3A6" },
  },
  premium: {
    monthly: { price_id: "price_1TMXFAFzAtsPH5R3xIbKLJLr", product_id: "prod_ULDg7JsB1Gn7vQ" },
    yearly: { price_id: "price_1TM0HvFzAtsPH5R3NAztryR3", product_id: "prod_UKfd9y2V3aZ4zf" },
  },
};

type BillingInterval = "monthly" | "yearly";

const plans = [
  {
    key: "basic" as const,
    name: "בסיסי",
    monthly: { price: "500", discountedPrice: "100", discount: "80%" },
    yearly: { price: "6,000", discountedPrice: "1,200", discount: "80%", perMonth: "100" },
    icon: Zap,
    popular: false,
    features: [
      "עד 50 פניות בחודש",
      "צ׳אט בוט מותאם אישית",
      "מעבר ל-WhatsApp",
      "דוח לידים בסיסי",
      "מצב Exit Intent בלבד",
      "תמיכה במייל",
    ],
  },
  {
    key: "pro" as const,
    name: "מתקדם",
    monthly: { price: "700", discountedPrice: "350", discount: "50%" },
    yearly: { price: "8,400", discountedPrice: "4,200", discount: "50%", perMonth: "350" },
    icon: Sparkles,
    popular: true,
    features: [
      "עד 200 פניות בחודש",
      "צ׳אט בוט מותאם אישית",
      "מעבר ל-WhatsApp",
      "דוח לידים מתקדם",
      "התראות בזמן אמת",
      "מצב Always On + Exit Intent",
      "תמיכה בצ׳אט",
    ],
  },
  {
    key: "premium" as const,
    name: "פרימיום",
    monthly: { price: "1,000", discountedPrice: "700", discount: "30%" },
    yearly: { price: "12,000", discountedPrice: "8,400", discount: "30%", perMonth: "700" },
    icon: Crown,
    popular: false,
    features: [
      "פניות ללא הגבלה",
      "צ׳אט בוט מותאם אישית",
      "מעבר ל-WhatsApp",
      "דוח לידים מתקדם + אנליטיקס",
      "התראות בזמן אמת",
      "Smart Mode 🔥 – כל מצבי הצ׳אט",
      "מיתוג מלא (לוגו + צבעים)",
      "תמיכה VIP + טלפון",
    ],
  },
];

const Upgrade = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [billing, setBilling] = useState<BillingInterval>("monthly");
  const [autoRenew, setAutoRenew] = useState<Record<string, boolean>>({
    basic: true,
    pro: true,
    premium: true,
  });
  const [subscription, setSubscription] = useState<any>(null);
  const [loadingSub, setLoadingSub] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }
    if (user) {
      supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .single()
        .then(({ data }) => {
          setSubscription(data);
          setLoadingSub(false);
        });
    }
  }, [user, authLoading, navigate]);

  const handleUpgrade = async (planKey: keyof typeof STRIPE_TIERS) => {
    if (autoRenew[planKey]) {
      const confirmed = window.confirm(
        "האם אתה בטוח שברצונך להירשם לתשלום מתחדש " +
          (billing === "monthly" ? "כל חודש" : "כל שנה") +
          "?\n\nאם לא — לחץ ביטול והסר את הסימון של 'חידוש אוטומטי' לפני שתמשיך."
      );
      if (!confirmed) return;
    }
    setCheckoutLoading(planKey);
    try {
      const priceId = STRIPE_TIERS[planKey][billing].price_id;
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { priceId, autoRenew: autoRenew[planKey] },
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err: any) {
      toast.error("שגיאה ביצירת דף תשלום: " + (err.message || "נסה שוב"));
    } finally {
      setCheckoutLoading(null);
    }
  };

  if (authLoading || loadingSub) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const trialDaysLeft = subscription
    ? Math.max(0, Math.ceil((new Date(subscription.trial_end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;

  const isExpired = subscription?.status === "expired";
  const isActive = subscription?.status === "active";

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <div className="fixed inset-0 gradient-hero pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-12">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          חזרה לדשבורד
        </button>

        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl sm:text-5xl font-black mb-3 font-display">
            <span className="text-foreground">שדרג את </span>
            <span className="text-gradient">החבילה שלך</span>
          </h1>

          {subscription && !isActive && (
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mt-3 ${
              isExpired
                ? "bg-destructive/20 text-destructive"
                : "glass text-primary"
            }`}>
              {isExpired
                ? "⏰ תקופת הניסיון שלך הסתיימה – בחר חבילה להמשך"
                : `🎉 נותרו ${trialDaysLeft} ימים בתקופת הניסיון`}
            </div>
          )}

          {isActive && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mt-3 glass text-green-400">
              ✅ החבילה שלך פעילה: {plans.find(p => p.key === subscription?.plan)?.name}
            </div>
          )}

          <p className="text-muted-foreground text-lg max-w-xl mx-auto mt-3">
            חודש ראשון <strong className="text-primary">חינם</strong> – אין צורך בכרטיס אשראי בתחילת תקופת הניסיון
          </p>

          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              onClick={() => setBilling("monthly")}
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-300 ${
                billing === "monthly"
                  ? "gradient-cta text-primary-foreground shadow-float"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              חודשי
            </button>
            <button
              onClick={() => setBilling("yearly")}
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2 ${
                billing === "yearly"
                  ? "gradient-cta text-primary-foreground shadow-float"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              שנתי
              <span className="text-xs bg-green-400/20 text-green-400 px-2 py-0.5 rounded-full font-bold">
                חסכון 20%
              </span>
            </button>
          </div>

        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          {plans.map((plan, i) => {
            const pricing = plan[billing];
            const planAutoRenew = autoRenew[plan.key];
            return (
              <motion.div
                key={plan.key}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`relative flex flex-col rounded-2xl p-6 sm:p-7 transition-all duration-300 ${
                  plan.popular
                    ? "glass-strong glow-ring scale-[1.03] sm:scale-105 shadow-float"
                    : "glass hover:glass-strong hover:glow-ring"
                } ${checkoutLoading === plan.key ? "ring-2 ring-primary" : ""}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full gradient-cta text-primary-foreground text-xs font-bold shadow-float">
                    הכי פופולרי 🔥
                  </div>
                )}

                <div className="flex items-center gap-3 mb-5">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    plan.popular ? "gradient-primary shadow-float" : "bg-secondary"
                  }`}>
                    <plan.icon className={`w-5 h-5 ${plan.popular ? "text-primary-foreground" : "text-primary"}`} />
                  </div>
                  <span className="text-lg font-extrabold text-foreground">{plan.name}</span>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-gradient font-display">₪{pricing.discountedPrice}</span>
                    <span className="text-lg text-muted-foreground line-through font-bold">₪{pricing.price}</span>
                    <span className="text-muted-foreground text-sm">/{billing === "monthly" ? "חודש" : "שנה"}</span>
                  </div>
                  {billing === "yearly" && "perMonth" in pricing && (
                    <p className="text-sm text-primary mt-1 font-bold">₪{pricing.perMonth}/חודש</p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
                      {pricing.discount} הנחה{billing === "monthly" ? " ל-3 חודשים!" : " קבוע לכל השנה!"}
                    </span>
                  </div>
                  {billing === "monthly" && (
                    <p className="text-xs text-primary mt-1 font-medium">חודש ראשון חינם</p>
                  )}
                </div>

                <ul className="flex-1 space-y-3 mb-7">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between mb-4 px-1">
                  <label htmlFor={`auto-renew-${plan.key}`} className="text-xs text-muted-foreground cursor-pointer flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5" />
                    חידוש אוטומטי
                  </label>
                  <div className="flex items-center gap-2">
                    <Switch
                      id={`auto-renew-${plan.key}`}
                      checked={planAutoRenew}
                      onCheckedChange={(checked) => setAutoRenew(prev => ({ ...prev, [plan.key]: checked }))}
                    />
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      planAutoRenew
                        ? "bg-green-400/10 text-green-400"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {planAutoRenew ? "פעיל" : "כבוי"}
                    </span>
                  </div>
                </div>

                <Button
                  onClick={() => handleUpgrade(plan.key)}
                  disabled={(isActive && subscription?.plan === plan.key) || checkoutLoading === plan.key}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
                    plan.popular
                      ? "gradient-cta text-primary-foreground shadow-float hover:shadow-glow hover:scale-[1.02]"
                      : "bg-secondary text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  {isActive && subscription?.plan === plan.key ? (
                    "✅ החבילה הנוכחית"
                  ) : checkoutLoading === plan.key ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    <span className="flex items-center gap-2 justify-center">
                      <CreditCard className="w-4 h-4" />
                      {isExpired ? "בחר חבילה" : "שדרג עכשיו"}
                    </span>
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>

        {/* Payment methods */}
        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="text-xs text-muted-foreground font-medium">תשלום מאובטח באמצעות</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {[
              { name: "Visa", bg: "bg-white", text: "text-[#1A1F71]", label: "VISA" },
              { name: "Mastercard", bg: "bg-white", text: "text-[#EB001B]", label: "Mastercard" },
              { name: "PayPal", bg: "bg-white", text: "text-[#003087]", label: "PayPal" },
              { name: "Apple Pay", bg: "bg-black", text: "text-white", label: " Pay" },
              { name: "Google Pay", bg: "bg-white", text: "text-foreground", label: "G Pay" },
            ].map((m) => (
              <div
                key={m.name}
                title={m.name}
                className={`${m.bg} ${m.text} h-9 px-3 rounded-md flex items-center justify-center text-xs font-black tracking-tight border border-border/50 shadow-sm`}
              >
                {m.label}
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            לשאלות ותמיכה: <a href="mailto:support@chat.nxtpro-ai.com" className="text-primary hover:underline">support@chat.nxtpro-ai.com</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Upgrade;
