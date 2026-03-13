import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { User, Save } from "lucide-react";

const DashboardSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("display_name").eq("user_id", user.id).single().then(({ data }) => {
      if (data) setDisplayName(data.display_name || "");
    });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("profiles").update({ display_name: displayName }).eq("user_id", user.id);
    setLoading(false);
    if (error) { toast({ title: "שגיאה", variant: "destructive" }); return; }
    toast({ title: "הפרופיל עודכן! ✅" });
  };

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold text-foreground">הגדרות</h1>
        <p className="text-muted-foreground text-sm">ניהול הפרופיל שלך</p>
      </div>

      <div className="bg-card rounded-xl border border-border p-6 space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center">
            <User className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <div className="font-medium text-foreground">{user?.email}</div>
            <div className="text-sm text-muted-foreground">בעל חשבון</div>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 block">שם תצוגה</label>
          <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="השם שלך" />
        </div>

        <Button onClick={handleSave} disabled={loading} className="gradient-cta text-primary-foreground">
          <Save className="w-4 h-4 ml-2" />
          {loading ? "שומר..." : "שמור שינויים"}
        </Button>
      </div>
    </div>
  );
};

export default DashboardSettings;
