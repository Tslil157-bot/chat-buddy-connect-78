import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Accessibility } from "lucide-react";
import { Button } from "@/components/ui/button";

const AccessibilityStatement = () => {
  const navigate = useNavigate();
  const lastUpdated = "27 במרץ, 2026";

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <div className="fixed inset-0 gradient-hero pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-float">
              <Accessibility className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-foreground font-display">הצהרת נגישות</h1>
              <p className="text-sm text-muted-foreground">עדכון אחרון: {lastUpdated}</p>
            </div>
          </div>

          <div className="glass-strong rounded-2xl p-6 sm:p-8 space-y-8 text-right leading-relaxed">
            <Section title="מחויבות לנגישות">
              <p>
                NxtPro AI (להלן: "החברה") מחויבת להנגיש את אתר האינטרנט ואת שירות ChatFlow לכלל האוכלוסייה, לרבות אנשים עם מוגבלויות, 
                וזאת בהתאם לחוק שוויון זכויות לאנשים עם מוגבלות, תשנ"ח-1998, ולתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), תשע"ג-2013.
              </p>
            </Section>

            <Section title="תקן הנגישות">
              <p>
                האתר עומד בדרישות תקן הנגישות הישראלי (ת"י 5568) המבוסס על הנחיות WCAG 2.1 ברמה AA של ארגון W3C הבינלאומי.
              </p>
            </Section>

            <Section title="התאמות הנגישות שבוצעו באתר">
              <ul className="list-disc pr-5 space-y-2">
                <li>התאמת האתר לקורא מסך (Screen Reader)</li>
                <li>ניווט מלא באמצעות מקלדת בלבד</li>
                <li>שימוש בניגודיות צבעים מספקת בין טקסט לרקע</li>
                <li>שימוש בתגיות HTML סמנטיות (כותרות, רשימות, טפסים)</li>
                <li>תיאור טקסטואלי חלופי (alt) לתמונות</li>
                <li>מבנה עמודים ברור ועקבי</li>
                <li>טפסים עם תוויות (labels) מתאימות לכל שדה</li>
                <li>הודעות שגיאה ברורות ומונגשות</li>
                <li>תמיכה בשינוי גודל טקסט ללא פגיעה בתצוגה</li>
                <li>תמיכה מלאה בכיוון RTL (ימין לשמאל)</li>
              </ul>
            </Section>

            <Section title="התאמות בווידג׳ט הצ׳אט">
              <ul className="list-disc pr-5 space-y-2">
                <li>כפתורי תשובות גדולים וברורים (ללא צורך בהקלדה)</li>
                <li>ניגודיות צבעים מותאמת בהתאם למיתוג העסק</li>
                <li>תמיכה במכשירים ניידים (מובייל וטאבלט)</li>
                <li>תצוגה רספונסיבית המותאמת לכל גודל מסך</li>
              </ul>
            </Section>

            <Section title="דפדפנים ומכשירים נתמכים">
              <p>האתר נבדק ומותאם לעבודה עם הדפדפנים הנפוצים:</p>
              <ul className="list-disc pr-5 space-y-1.5">
                <li>Google Chrome (גרסה עדכנית)</li>
                <li>Mozilla Firefox (גרסה עדכנית)</li>
                <li>Apple Safari (גרסה עדכנית)</li>
                <li>Microsoft Edge (גרסה עדכנית)</li>
              </ul>
              <p>האתר מותאם למחשב שולחני, מחשב נייד, טאבלט וטלפון נייד.</p>
            </Section>

            <Section title="סייגים">
              <p>
                למרות מאמצינו להנגיש את כל העמודים והתכנים באתר, ייתכן שחלק מהתכנים טרם הונגשו או טרם הונגשו באופן מלא. 
                אנו פועלים באופן שוטף לשפר ולהנגיש את כלל התכנים באתר.
              </p>
            </Section>

            <Section title="משוב ופניות בנושא נגישות">
              <p>
                אם נתקלת בבעיית נגישות באתר או ברכיב כלשהו של השירות, נשמח לשמוע ולטפל בכך בהקדם.
              </p>
              <p>ניתן לפנות אלינו בכל אחת מהדרכים הבאות:</p>
              <ul className="list-disc pr-5 space-y-1.5">
                <li>
                  אימייל:{" "}
                  <a href="mailto:support@chat.nxtpro-ai.com" className="text-primary hover:underline">
                    support@chat.nxtpro-ai.com
                  </a>
                </li>
                <li>נושא הפנייה: "בעיית נגישות"</li>
              </ul>
              <p>אנו מתחייבים לטפל בפניות נגישות תוך 7 ימי עסקים.</p>
            </Section>

            <Section title="רכז/ת נגישות">
              <p>שם: צוות NxtPro AI</p>
              <p>
                דוא״ל:{" "}
                <a href="mailto:support@chat.nxtpro-ai.com" className="text-primary hover:underline">
                  support@chat.nxtpro-ai.com
                </a>
              </p>
            </Section>
          </div>

          <div className="flex justify-center mt-8">
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              className="flex items-center gap-2"
            >
              <ArrowRight className="w-4 h-4" />
              חזרה
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h2 className="text-lg font-bold text-foreground mb-3">{title}</h2>
    <div className="text-muted-foreground space-y-2 text-sm">{children}</div>
  </div>
);

export default AccessibilityStatement;
