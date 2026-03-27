import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

const Terms = () => {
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
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-foreground font-display">תקנון תנאי שימוש</h1>
              <p className="text-sm text-muted-foreground">עדכון אחרון: {lastUpdated}</p>
            </div>
          </div>

          <div className="glass-strong rounded-2xl p-6 sm:p-8 space-y-8 text-right leading-relaxed">
            <Section title="1. הגדרות">
              <p><strong>"ChatFlow"</strong> / <strong>"השירות"</strong> — פלטפורמת הצ׳אט בוט החכם המסופקת על ידי NxtPro AI, הכוללת ווידג׳ט צ׳אט להטמעה באתרים, דשבורד ניהול, ומערכת איסוף לידים.</p>
              <p><strong>"המשתמש"</strong> / <strong>"הלקוח"</strong> — כל אדם או עסק שנרשם לשירות ומשתמש בו.</p>
              <p><strong>"תקופת הניסיון"</strong> — 30 ימים ראשונים ללא תשלום מיום ההרשמה.</p>
            </Section>

            <Section title="2. תנאים כלליים">
              <p>בהרשמה לשירות, המשתמש מאשר כי קרא, הבין והסכים לכל תנאי השימוש המפורטים בתקנון זה. השימוש בשירות מותנה בקבלת תנאים אלו במלואם.</p>
              <p>ChatFlow שומרת לעצמה את הזכות לעדכן תקנון זה מעת לעת. שינויים מהותיים יובאו לידיעת המשתמשים באמצעות הודעה במייל או בדשבורד.</p>
            </Section>

            <Section title="3. תיאור השירות">
              <ul className="list-disc pr-5 space-y-1.5">
                <li>ווידג׳ט צ׳אט חכם להטמעה באתר הלקוח</li>
                <li>מערכת זיהוי נטישה (Exit Intent) עם פופאפ מותאם</li>
                <li>איסוף וניהול לידים עם דוחות מפורטים</li>
                <li>מעבר אוטומטי ל-WhatsApp</li>
                <li>דשבורד ניהול עם התאמה אישית מלאה</li>
                <li>התראות בזמן אמת על פניות חדשות</li>
              </ul>
            </Section>

            <Section title="4. הרשמה ותקופת ניסיון">
              <p>ההרשמה לשירות כוללת תקופת ניסיון חינם של 30 יום. בתקופה זו המשתמש נהנה מגישה מלאה לכל תכונות החבילה שבחר, ללא צורך בהזנת פרטי כרטיס אשראי.</p>
              <p>בתום תקופת הניסיון, על המשתמש לבחור חבילה בתשלום כדי להמשיך להשתמש בשירות. ללא שדרוג, הגישה לשירות תוגבל.</p>
            </Section>

            <Section title="5. מחירים ותשלום">
              <p>השירות מוצע ב-3 חבילות מנוי חודשיות:</p>
              <ul className="list-disc pr-5 space-y-1.5">
                <li><strong>בסיסי</strong> — ₪500/חודש (עד 50 פניות)</li>
                <li><strong>מתקדם</strong> — ₪700/חודש (עד 200 פניות)</li>
                <li><strong>פרימיום</strong> — ₪1,000/חודש (פניות ללא הגבלה)</li>
              </ul>
              <p>המחירים אינם כוללים מע״מ (אלא אם צוין אחרת). ChatFlow רשאית לעדכן מחירים עם הודעה מוקדמת של 30 יום.</p>
            </Section>

            <Section title="6. ביטול והפסקת שימוש">
              <p>המשתמש רשאי לבטל את המנוי בכל עת, ללא דמי ביטול. הביטול ייכנס לתוקף בסוף תקופת החיוב השוטפת.</p>
              <p>ChatFlow שומרת לעצמה את הזכות להשעות או לסגור חשבון משתמש שמפר את תנאי השימוש, לאחר מתן התראה סבירה.</p>
              <p>בעת ביטול, נתוני הלידים של המשתמש יישמרו למשך 30 יום נוספים, ולאחר מכן יימחקו לצמיתות.</p>
            </Section>

            <Section title="7. פרטיות ואבטחת מידע">
              <p>ChatFlow מתחייבת לשמור על פרטיות המידע של המשתמשים ושל הלקוחות הסופיים (מבקרי האתר) בהתאם לחוקי הגנת הפרטיות הרלוונטיים.</p>
              <ul className="list-disc pr-5 space-y-1.5">
                <li>המידע שנאסף (שם, טלפון, אימייל) משמש אך ורק לצורך העברת הליד לבעל העסק</li>
                <li>ChatFlow לא תמכור, תשכיר או תעביר מידע אישי לצדדים שלישיים</li>
                <li>כל המידע מאוחסן בשרתים מאובטחים עם הצפנה מלאה</li>
                <li>המשתמש אחראי לשמירה על סיסמת החשבון שלו</li>
              </ul>
            </Section>

            <Section title="8. קניין רוחני">
              <p>כל הזכויות בשירות, כולל קוד, עיצוב, לוגו ותוכן, שייכות ל-NxtPro AI. המשתמש מקבל רישיון שימוש מוגבל ולא בלעדי בשירות לתקופת המנוי בלבד.</p>
              <p>התוכן שהמשתמש מזין למערכת (שם העסק, הודעות מותאמות, לוגו) נשאר בבעלותו המלאה.</p>
            </Section>

            <Section title="9. הגבלת אחריות">
              <p>ChatFlow מספקת את השירות "כמות שהוא" (AS IS). אין אנו מתחייבים לתוצאות עסקיות ספציפיות כתוצאה מהשימוש בשירות.</p>
              <p>ChatFlow לא תהיה אחראית לנזקים עקיפים, תוצאתיים, או מיוחדים הנובעים מהשימוש בשירות או מחוסר יכולת להשתמש בו.</p>
              <p>אחריות ChatFlow המרבית לא תעלה על סכום התשלומים ששולמו על ידי המשתמש ב-3 החודשים האחרונים.</p>
            </Section>

            <Section title="10. שימוש אסור">
              <p>המשתמש מתחייב שלא:</p>
              <ul className="list-disc pr-5 space-y-1.5">
                <li>להשתמש בשירות לצרכים בלתי חוקיים</li>
                <li>להעביר ספאם או הודעות מטעות דרך הצ׳אט</li>
                <li>לנסות לפרוץ, לשנות או לשבש את פעילות המערכת</li>
                <li>להעתיק, לשכפל או ליצור עותקים של השירות</li>
                <li>להשתמש בשירות בדרך שפוגעת בחוויית משתמשים אחרים</li>
              </ul>
            </Section>

            <Section title="11. זמינות השירות">
              <p>ChatFlow שואפת לזמינות של 99.9% אך אינה מתחייבת לזמינות רציפה ללא הפרעות. תחזוקות מתוכננות יתבצעו, ככל הניתן, בשעות בהן הפעילות נמוכה.</p>
            </Section>

            <Section title="12. יצירת קשר">
              <p>לשאלות, בקשות או תלונות בנוגע לתקנון זה או לשירות:</p>
              <p>
                אימייל:{" "}
                <a href="mailto:support@chat.nxtpro-ai.com" className="text-primary hover:underline">
                  support@chat.nxtpro-ai.com
                </a>
              </p>
            </Section>

            <Section title="13. דין חל וסמכות שיפוט">
              <p>תקנון זה כפוף לחוקי מדינת ישראל. כל סכסוך הנובע מתקנון זה או מהשימוש בשירות יידון בבתי המשפט המוסמכים בישראל.</p>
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

export default Terms;
