import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Copy, Check, Code, Sparkles, MessageCircle, Zap, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface Business {
  id: string;
  name: string;
  logo_url: string | null;
  primary_color: string;
  business_type: string;
}

const EmbedCode = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [copied, setCopied] = useState(false);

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
<script>
  (function() {
    var s = document.createElement('script');
    s.src = '${publishedUrl}/widget.js';
    s.setAttribute('data-business-id', '${bizId}');
    s.async = true;
    document.body.appendChild(s);
  })();
</script>`;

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

      {/* Business selector */}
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
              הדבק את הקוד הבא לפני תגית <code className="bg-secondary px-1.5 py-0.5 rounded text-accent-foreground">{'</body>'}</code> באתר שלך
            </p>
            <pre className="bg-secondary rounded-lg p-4 text-xs overflow-x-auto border border-border" dir="ltr">
              <code>{scriptCode(selected)}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmbedCode;
