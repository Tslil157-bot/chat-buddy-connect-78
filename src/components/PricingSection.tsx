import { Rocket, Shield, Clock, CreditCard } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const PricingSection = () => {
  const navigate = useNavigate();

  return (
    <section id="pricing" className="relative z-10 max-w-3xl mx-auto px-4 py-20">
      <motion.div
        className="text-center mb-10"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-3xl sm:text-5xl font-black mb-4 font-display">
          <span className="text-foreground">מבצע </span>
          <span className="text-gradient">השקה</span>
        </h2>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          גישה חינמית ל-50 המשתמשים הראשונים במהלך תקופת ההשקה 🚀
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="glass-strong glow-ring rounded-2xl p-8 sm:p-10 text-center"
      >
        <div className="flex flex-wrap items-center justify-center gap-6 mb-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <span>50 משתמשים ראשונים</span>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            <span>ללא כרטיס אשראי</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <span>ללא התחייבות</span>
          </div>
        </div>

        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          לרגל ההשקה – 50 המשתמשים הראשונים מקבלים גישה חינמית מלאה לכל הכלים: צ׳אט בוט מותאם, מעבר ל-WhatsApp, דוחות לידים ועוד.
          הצטרפ/י עכשיו לפני שייגמרו המקומות!
        </p>

        <button
          onClick={() => navigate("/trial-signup?plan=basic")}
          className="gradient-cta text-primary-foreground px-10 py-4 rounded-xl font-bold text-lg shadow-float hover:shadow-glow hover:scale-[1.02] transition-all duration-300 flex items-center gap-3 justify-center mx-auto"
        >
          <Rocket className="w-5 h-5" />
          הצטרפ/י לתקופת ההשקה
        </button>
      </motion.div>

      <div className="text-center mt-8">
        <p className="text-sm text-muted-foreground">
          לשאלות ותמיכה: <a href="mailto:support@chat.nxtpro-ai.com" className="text-primary hover:underline">support@chat.nxtpro-ai.com</a>
        </p>
      </div>
    </section>
  );
};

export default PricingSection;
