import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Copy, Check, Code, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  const [copied, setCopied] = useState<string>("");

  useEffect(() => {
    if (!user) return;
    supabase.from("businesses").select("id, name, logo_url, primary_color, business_type").eq("is_active", true).then(({ data }) => {
      setBusinesses(data || []);
      if (data && data.length > 0) setSelected(data[0].id);
    });
  }, [user]);

  // Use published URL for embed codes, not preview URL
  const baseUrl = window.location.hostname.includes('lovableproject.com')
    ? window.location.origin.replace('lovableproject.com', 'lovable.app').replace(/--[^.]+/, '')
    : window.location.origin;

  const scriptCode = (bizId: string) =>
`<!-- ChatFlow Widget -->
<script>
  (function() {
    var s = document.createElement('script');
    s.src = '${baseUrl}/widget.js?v=${Date.now()}';
    s.setAttribute('data-business-id', '${bizId}');
    s.async = true;
    document.body.appendChild(s);
  })();
</script>`;

  const iframeCode = (bizId: string) =>
`<!-- ChatFlow Widget (iframe) -->
<iframe
  src="${baseUrl}/embed/${bizId}"
  style="position:fixed;bottom:20px;left:20px;width:400px;height:550px;border:none;z-index:9999;border-radius:16px;box-shadow:0 25px 60px rgba(0,0,0,0.3);"
  allow="clipboard-write"
></iframe>`;

  const copyCode = (code: string, type: string) => {
    navigator.clipboard.writeText(code);
    setCopied(type);
    toast({ title: "הקוד הועתק! 📋" });
    setTimeout(() => setCopied(""), 2000);
  };

  if (businesses.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">קוד הטמעה</h1>
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <Code className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">צור עסק פעיל כדי לקבל קוד הטמעה</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">קוד הטמעה</h1>
        <p className="text-muted-foreground text-sm">העתק את הקוד והדבק באתר של הלקוח</p>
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
        <Tabs defaultValue="script" dir="rtl">
          <TabsList className="grid w-full max-w-sm grid-cols-2">
            <TabsTrigger value="script" className="gap-2">
              <Code className="w-4 h-4" /> תגית Script
            </TabsTrigger>
            <TabsTrigger value="iframe" className="gap-2">
              <Globe className="w-4 h-4" /> iframe
            </TabsTrigger>
          </TabsList>

          <TabsContent value="script" className="mt-4">
            <div className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-foreground">הטמעה באמצעות Script</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyCode(scriptCode(selected), "script")}
                >
                  {copied === "script" ? <Check className="w-4 h-4 ml-1" /> : <Copy className="w-4 h-4 ml-1" />}
                  {copied === "script" ? "הועתק!" : "העתק"}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mb-3">הדבק לפני תגית {'</body>'} באתר</p>
              <pre className="bg-secondary rounded-lg p-4 text-xs overflow-x-auto" dir="ltr">
                <code>{scriptCode(selected)}</code>
              </pre>
            </div>
          </TabsContent>

          <TabsContent value="iframe" className="mt-4">
            <div className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-foreground">הטמעה באמצעות iframe</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyCode(iframeCode(selected), "iframe")}
                >
                  {copied === "iframe" ? <Check className="w-4 h-4 ml-1" /> : <Copy className="w-4 h-4 ml-1" />}
                  {copied === "iframe" ? "הועתק!" : "העתק"}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mb-3">הדבק באתר במיקום הרצוי</p>
              <pre className="bg-secondary rounded-lg p-4 text-xs overflow-x-auto" dir="ltr">
                <code>{iframeCode(selected)}</code>
              </pre>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

export default EmbedCode;
