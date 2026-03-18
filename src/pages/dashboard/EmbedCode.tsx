import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Copy, Check, Code } from "lucide-react";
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
`<!-- ChatFlow Widget -->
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

  if (businesses.length === 0) {
    return (
      <div className="space-y-6" dir="rtl">
        <h1 className="text-2xl font-bold text-foreground">קוד הטמעה</h1>
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <Code className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">צור עסק פעיל כדי לקבל קוד הטמעה</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">קוד הטמעה</h1>
        <p className="text-muted-foreground text-sm">העתק את הקוד והדבק לפני תגית {'</body>'} באתר של הלקוח</p>
      </div>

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
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">קוד הטמעה</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyCode(scriptCode(selected))}
            >
              {copied ? <Check className="w-4 h-4 ml-1" /> : <Copy className="w-4 h-4 ml-1" />}
              {copied ? "הועתק!" : "העתק"}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mb-3">הדבק את הקוד לפני תגית {'</body>'} באתר</p>
          <pre className="bg-secondary rounded-lg p-4 text-xs overflow-x-auto" dir="ltr">
            <code>{scriptCode(selected)}</code>
          </pre>
        </div>
      )}
    </div>
  );
};

export default EmbedCode;
