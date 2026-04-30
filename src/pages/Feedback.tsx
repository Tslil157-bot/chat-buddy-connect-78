import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";
import { Star, Loader2, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const Feedback = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const source = params.get("source") || "welcome_email";
  const initialRating = Math.max(0, Math.min(5, parseInt(params.get("rating") || "0", 10) || 0));

  const [overall, setOverall] = useState(initialRating);
  const [ease, setEase] = useState(0);
  const [recommend, setRecommend] = useState(0);
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (overall === 0) {
      toast.error("בחר/י דירוג כללי");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("feedback_responses").insert({
      user_id: user?.id ?? null,
      email: user?.email ?? null,
      overall_rating: overall,
      ease_of_use_rating: ease || null,
      recommend_rating: recommend || null,
      comments: comments.trim() || null,
      source,
    });
    setSubmitting(false);
    if (error) {
      toast.error("שגיאה בשליחת המשוב, נסה/י שוב");
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
        <div className="fixed inset-0 gradient-hero pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 glass-strong rounded-2xl p-10 max-w-md text-center"
        >
          <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h1 className="text-2xl font-black mb-2 text-foreground">תודה רבה! 🙏</h1>
          <p className="text-muted-foreground mb-6">
            המשוב שלך עוזר לנו להשתפר ולתת לך חוויה טובה יותר.
          </p>
          <Button onClick={() => navigate("/dashboard")} className="gradient-cta text-primary-foreground">
            חזרה לדשבורד
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <div className="fixed inset-0 gradient-hero pointer-events-none" />
      <div className="relative z-10 max-w-2xl mx-auto px-4 py-12">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          חזרה
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-black mb-3 font-display">
            <span className="text-gradient">איך החוויה שלך?</span>
          </h1>
          <p className="text-muted-foreground">
            המשוב שלך עוזר לנו לשפר את NxtChat. ייקח דקה. 💜
          </p>
        </motion.div>

        <div className="glass-strong rounded-2xl p-6 sm:p-8 space-y-8">
          {/* Overall rating */}
          <div>
            <label className="block text-sm font-bold text-foreground mb-3">
              דירוג כללי של המערכת *
            </label>
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setOverall(n)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-10 h-10 ${
                      n <= overall ? "fill-primary text-primary" : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Ease of use */}
          <div>
            <label className="block text-sm font-bold text-foreground mb-3">
              עד כמה היה קל להשתמש?
            </label>
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setEase(n)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      n <= ease ? "fill-primary text-primary" : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* NPS */}
          <div>
            <label className="block text-sm font-bold text-foreground mb-3">
              באיזו סבירות תמליץ/י לחבר? (0-10)
            </label>
            <div className="flex gap-1.5 justify-center flex-wrap">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <button
                  key={n}
                  onClick={() => setRecommend(n)}
                  className={`w-9 h-9 rounded-lg font-bold text-sm transition-all ${
                    recommend === n
                      ? "gradient-cta text-primary-foreground scale-110 shadow-float"
                      : "glass text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Comments */}
          <div>
            <label className="block text-sm font-bold text-foreground mb-3">
              הערות חופשיות (אופציונלי)
            </label>
            <Textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="מה אהבת? מה אפשר לשפר?"
              rows={4}
              className="resize-none"
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-6 gradient-cta text-primary-foreground font-bold text-base shadow-float hover:shadow-glow"
          >
            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "שלח/י משוב"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Feedback;
