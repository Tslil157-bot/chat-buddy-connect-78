import { Check, Sparkles, Zap, Crown, Rocket } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const plans = [
  {
    name: "בסיסי",
    price: "500",
    discountedPrice: "100",
    discount: "80%",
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
    name: "מתקדם",
    price: "700",
    discountedPrice: "350",
    discount: "50%",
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
    name: "פרימיום",
    price: "1,000",
    discountedPrice: "700",
    discount: "30%",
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

const PricingSection = () => {
  const navigate = useNavigate();

  return (
    <section id="pricing" className="relative z-10 max-w-5xl mx-auto px-4 py-20">
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-3xl sm:text-5xl font-black mb-4 font-display">
          <span className="text-foreground">בחר את </span>
          <span className="text-gradient">החבילה שלך</span>
        </h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          חודש ראשון <strong className="text-primary">חינם</strong> – אין צורך בכרטיס אשראי בתחילת תקופת הניסיון
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className={`relative flex flex-col rounded-2xl p-6 sm:p-7 transition-all duration-300 ${
              plan.popular
                ? "glass-strong glow-ring scale-[1.03] sm:scale-105 shadow-float"
                : "glass hover:glass-strong hover:glow-ring"
            }`}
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
                <span className="text-4xl font-black text-gradient font-display">₪{plan.discountedPrice}</span>
                <span className="text-lg text-muted-foreground line-through font-bold">₪{plan.price}</span>
                <span className="text-muted-foreground text-sm">/חודש</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">{plan.discount} הנחה ל-3 חודשים!</span>
              </div>
              <p className="text-xs text-primary mt-1 font-medium">חודש ראשון חינם • ללא התחייבות</p>
            </div>

            <ul className="flex-1 space-y-3 mb-7">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm">
                  <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={() => navigate(`/trial-signup?plan=${encodeURIComponent(plan.name)}`)}
              className={`w-full py-3 rounded-xl font-bold text-sm transition-all duration-300 flex items-center gap-2 justify-center ${
                plan.popular
                  ? "gradient-cta text-primary-foreground shadow-float hover:shadow-glow hover:scale-[1.02]"
                  : "bg-secondary text-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <Rocket className="w-4 h-4" />
              התחל חינם ל-30 יום
            </button>
          </motion.div>
        ))}
      </div>

      <div className="text-center mt-8">
        <p className="text-sm text-muted-foreground">
          לשאלות ותמיכה: <a href="mailto:support@chat.nxtpro-ai.com" className="text-primary hover:underline">support@chat.nxtpro-ai.com</a>
        </p>
      </div>
    </section>
  );
};

export default PricingSection;
