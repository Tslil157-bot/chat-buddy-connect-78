import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Copy, Check, Code, Sparkles, MessageCircle, Zap, Shield, Globe, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import EmbedAnimatedDemo from "@/components/dashboard/EmbedAnimatedDemo";

interface Business {
  id: string;
  name: string;
  logo_url: string | null;
  primary_color: string;
  business_type: string;
}

interface PlatformGuide {
  name: string;
  icon: string;
  steps: string[];
}

const platformGuides: PlatformGuide[] = [
  {
    name: "WordPress",
    icon: "🔵",
    steps: [
      "היכנס ללוח הבקרה של וורדפרס שלך",
      "🌐 לכל האתר: עבור אל תבנית → עורך (Appearance → Theme Editor) והדבק את הקוד בקובץ header.php בתוך תגית <head> לפני </head>",
      "לחלופין: התקן תוסף WPCode → הוסף Snippet חדש → הדבק את הקוד → הגדר מיקום ל-Site Wide Header",
      "📄 לעמוד ספציפי בלבד: הדבק את הקוד בתוך ה-<body> של אותו עמוד בלבד (בתבנית העמוד או דרך WPCode עם כלל מיקוד לעמוד מסוים)",
      "שמור ובדוק שהצ׳אט מופיע",
    ],
  },
  {
    name: "Wix",
    icon: "🟣",
    steps: [
      "היכנס לעורך של Wix",
      'עבור אל הגדרות → מתקדם → קוד מותאם אישית (Settings → Advanced → Custom Code)',
      'לחץ על "+ הוסף קוד" (Add Code) והדבק את הקוד',
      '🌐 לכל האתר: בחר מיקום Head ובחר "כל הדפים" (All Pages)',
      '📄 לעמוד ספציפי: בחר מיקום Body ובחר "דפים ספציפיים" (Choose specific pages)',
      "לחץ על שמור ופרסם את האתר",
    ],
  },
  {
    name: "Shopify",
    icon: "🟢",
    steps: [
      "היכנס לפאנל הניהול של Shopify",
      "עבור אל ערוצי מכירה → חנות מקוונת → ערכות נושא (Online Store → Themes)",
      'לחץ על "פעולות" → "ערוך קוד" (Actions → Edit Code)',
      "🌐 לכל האתר: פתח את theme.liquid והדבק את הקוד בתוך <head> לפני </head>",
      "📄 לעמוד ספציפי: הדבק את הקוד בתוך ה-<body> של תבנית העמוד הרלוונטי בלבד (למשל page.liquid)",
      "שמור — הצ׳אט יופיע בהתאם למיקום שבחרת",
    ],
  },
  {
    name: "HTML רגיל",
    icon: "📄",
    steps: [
      "פתח את קבצי ה-HTML של האתר שלך",
      "🌐 לכל האתר: הדבק את הקוד בתוך <head> בקובץ ה-header/layout/template המשותף לכל הדפים",
      "📄 לעמוד ספציפי: הדבק את הקוד בתוך ה-<body> של אותו עמוד בלבד",
      "💡 header = כל האתר, body בעמוד = רק באותו עמוד",
      "שמור והעלה את הקובץ לשרת",
    ],
  },
  {
    name: "Google Tag Manager",
    icon: "📊",
    steps: [
      "היכנס ל-Google Tag Manager",
      'צור תגית (Tag) חדשה מסוג "Custom HTML"',
      "הדבק את הקוד בתיבת ה-HTML",
      '🌐 לכל האתר: הגדר טריגר "All Pages"',
      '📄 לעמוד ספציפי: הגדר טריגר עם כלל Page URL contains (כתובת העמוד)',
      "שמור ופרסם את הגרסה",
    ],
  },
  {
    name: "Elementor (WordPress)",
    icon: "🔶",
    steps: [
      "היכנס ללוח הבקרה של וורדפרס",
      "עבור אל Elementor → Custom Code (דורש Elementor Pro)",
      '🌐 לכל האתר: לחץ "הוסף חדש" ובחר מיקום <head>, הגדר להצגה בכל האתר',
      "📄 לעמוד ספציפי: בחר מיקום </body> והגדר כללי הצגה לעמוד מסוים בלבד",
      "לחלופין ללא Pro: השתמש בתוסף WPCode כמתואר במדריך וורדפרס",
    ],
  },
];

const EmbedCode = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [expandedPlatform, setExpandedPlatform] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("businesses").select("id, name, logo_url, primary_color, business_type").eq("is_active", true).then(({ data }) => {
      setBusinesses(data || []);
      if (data && data.length > 0) setSelected(data[0].id);
    });
  }, [user]);

  const publishedUrl = 'https://chat-buddy-connect-78.lovable.app';

  const scriptCode = (bizId: string) =>
`<!-- צ'אט חכם – Smart Chat Widget -->
<script src="${publishedUrl}/widget.js" data-business-id="${bizId}" defer></script>`;

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast({ title: "הקוד הועתק! 📋" });
    setTimeout(() => setCopied(false), 2000);
  };

  const features = [
    { icon: Sparkles, title: "צ'אט חכם ואוטומטי", desc: "תסריטי שיחה מותאמים אישית לכל עסק" },
    { icon: Zap, title: "המרות גבוהות", desc: "זיהוי נטישה והצעות מיוחדות בזמן אמת" },
    { icon: Shield, title: "קל להטמעה", desc: "שורת קוד אחת – והצ'אט באוויר" },
  ];

  if (businesses.length === 0) {
    return (
      <div className="space-y-6" dir="rtl">
        <h1 className="text-2xl font-bold text-foreground">הטמעת צ'אט חכם</h1>
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <Code className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">צור עסק פעיל כדי לקבל קוד הטמעה</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8" dir="rtl">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6">
        <div className="absolute inset-0 bg-gradient-to-bl from-primary/10 via-transparent to-accent/10 pointer-events-none" />
        <div className="relative flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl gradient-cta flex items-center justify-center shadow-float">
            <MessageCircle className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              צ'אט חכם
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full gradient-primary text-primary-foreground">
                Smart Chat
              </span>
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">הטמע צ'אט חכם ואוטומטי באתר שלך בדקות</p>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {features.map((f, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-4 flex items-start gap-3 hover:border-primary/30 transition-colors">
            <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
              <f.icon className="w-4.5 h-4.5 text-accent-foreground" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">{f.title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Business selector + code */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <div>
          <label className="text-sm font-medium mb-1.5 block text-foreground">בחר עסק</label>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="w-full max-w-sm h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        {selected && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Code className="w-4 h-4 text-muted-foreground" />
                קוד הטמעה
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyCode(scriptCode(selected))}
                className="glow-ring"
              >
                {copied ? <Check className="w-4 h-4 ml-1" /> : <Copy className="w-4 h-4 ml-1" />}
                {copied ? "הועתק!" : "העתק קוד"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              🌐 <strong>לכל האתר:</strong> הדבק בתוך <code className="bg-secondary px-1.5 py-0.5 rounded text-accent-foreground">{'<head>'}</code> לפני <code className="bg-secondary px-1.5 py-0.5 rounded text-accent-foreground">{'</head>'}</code> בקובץ ה-Header/Layout הגלובלי
              <br />
              📄 <strong>לעמוד ספציפי:</strong> הדבק בתוך <code className="bg-secondary px-1.5 py-0.5 rounded text-accent-foreground">{'<body>'}</code> של אותו עמוד בלבד
            </p>
            <pre className="bg-secondary rounded-lg p-4 text-xs overflow-x-auto border border-border" dir="ltr">
              <code>{scriptCode(selected)}</code>
            </pre>
          </div>
        )}
      </div>

      {/* Animated Demo */}
      <EmbedAnimatedDemo />

      {/* Platform Integration Guides */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
            <Globe className="w-4.5 h-4.5 text-accent-foreground" />
          </div>
          <div>
            <h2 className="font-bold text-foreground text-lg">מדריך הטמעה לפי פלטפורמה</h2>
            <p className="text-xs text-muted-foreground">לחץ על הפלטפורמה שלך לקבלת הוראות מפורטות</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {platformGuides.map((platform) => {
            const isExpanded = expandedPlatform === platform.name;
            return (
              <div
                key={platform.name}
                className="border border-border rounded-xl overflow-hidden transition-colors hover:border-primary/30"
              >
                <button
                  onClick={() => setExpandedPlatform(isExpanded ? null : platform.name)}
                  className="w-full flex items-center justify-between px-4 py-3 text-right bg-secondary/30 hover:bg-secondary/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{platform.icon}</span>
                    <span className="font-semibold text-sm text-foreground">{platform.name}</span>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-4 py-3 space-y-2 border-t border-border bg-background/50">
                    <ol className="space-y-2">
                      {platform.steps.map((step, idx) => (
                        <li key={idx} className="flex gap-2 text-sm">
                          <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="text-muted-foreground">{step}</span>
                        </li>
                      ))}
                    </ol>
                    <div className="mt-3 p-3 rounded-lg bg-accent/30 border border-accent/50">
                      <p className="text-xs text-accent-foreground font-medium">
                        💡 טיפ: ודא שהקוד מוטמע באופן גלובלי (בכל הדפים) כדי שהצ׳אט יופיע בכל מקום באתר
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default EmbedCode;
