import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { User, Save, Upload, Sparkles, Loader2, Check } from "lucide-react";

const DashboardSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("display_name, avatar_url").eq("user_id", user.id).single().then(({ data }) => {
      if (data) {
        setDisplayName(data.display_name || "");
        setAvatarUrl(data.avatar_url || null);
      }
    });
  }, [user]);

  const uploadFileToStorage = async (file: File, suffix: string) => {
    if (!user) throw new Error("not authenticated");
    const ext = file.name.split(".").pop() || "png";
    const path = `${user.id}/${suffix}-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (upErr) throw upErr;
    const { data: { publicUrl } } = supabase.storage.from("avatars").getPublicUrl(path);
    return publicUrl;
  };

  const persistAvatarUrl = async (url: string) => {
    if (!user) return;
    const { error } = await supabase.from("profiles").update({ avatar_url: url }).eq("user_id", user.id);
    if (error) throw error;
    setAvatarUrl(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    try {
      const url = await uploadFileToStorage(file, "photo");
      await persistAvatarUrl(url);
      toast({ title: "התמונה הועלתה! 📸", description: "אפשר גם להפוך אותה לאווטר מצויר" });
    } catch (err: any) {
      toast({ title: "שגיאה בהעלאה", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const generateAiAvatar = async () => {
    if (!avatarUrl || !user) {
      toast({ title: "העלה תמונה קודם", variant: "destructive" });
      return;
    }
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-avatar-from-photo", {
        body: { imageUrl: avatarUrl, style: "3d" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const dataUrl: string = data.imageDataUrl;
      // Convert data URL → File and upload
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], "ai-avatar.png", { type: blob.type || "image/png" });
      const url = await uploadFileToStorage(file, "ai");
      await persistAvatarUrl(url);
      toast({ title: "האווטר נוצר בהצלחה! ✨" });
    } catch (err: any) {
      toast({ title: "שגיאה ביצירת אווטר", description: err.message, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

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

      <div className="bg-card rounded-xl border border-border p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-full overflow-hidden border border-border bg-muted flex items-center justify-center">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-7 h-7 text-muted-foreground" />
            )}
          </div>
          <div>
            <div className="font-medium text-foreground">{user?.email}</div>
            <div className="text-sm text-muted-foreground">בעל חשבון</div>
          </div>
        </div>

        {/* Avatar controls */}
        <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold">תמונת פרופיל</span>
          </div>
          <p className="text-xs text-muted-foreground">
            העלה תמונה שלך — היא תשמש כתמונת פרופיל. אפשר גם להמיר אותה לאווטר מצויר ע"י AI.
          </p>

          <div className="flex flex-wrap gap-2">
            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border cursor-pointer hover:bg-muted transition-colors text-sm font-medium">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading ? "מעלה..." : "העלה תמונה"}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={generateAiAvatar}
              disabled={!avatarUrl || generating}
              className="gap-2"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {generating ? "יוצר אווטר..." : "הפוך לאווטר AI"}
            </Button>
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
