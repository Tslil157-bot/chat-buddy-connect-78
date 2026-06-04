import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Upload, Globe, Sparkles, Loader2, Check, Brain, MessageCircle, MessageSquare, Lock, ZoomIn } from "lucide-react";
import KnowledgeInterviewDialog from "@/components/dashboard/KnowledgeInterviewDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { Database } from "@/integrations/supabase/types";
import { avatarMap, getVariantsForType, variantLabels } from "@/components/chat/CategoryAvatar";
import { useAuth } from "@/hooks/useAuth";

type Business = Database["public"]["Tables"]["businesses"]["Row"];

interface BusinessSettingsTabProps {
  business: Business;
  plan?: string;
  onUpdate: (updated: Partial<Business>) => void;
  onLiveColorChange?: (colors: { primary_color: string; secondary_color: string; background_color: string; text_color: string }) => void;
}

const avatarLabels: Record<string, string> = {
  restaurant: "שף / מסעדה",
  beauty: "מכון יופי",
  gym: "מאמן כושר",
  lawyer: "עורך דין",
  dental: "רופא שיניים",
  cleaning: "ניקיון",
  garage: "מכונאי",
  realestate: "נדל״ן",
  photographer: "צלם",
  pets: "חיות מחמד",
  flowers: "פרחים",
  travel: "נסיעות",
  fashion: "אופנה",
  electronics: "טכנולוגיה",
  furniture: "מעצב פנים",
  baby: "תינוקות",
  insurance: "ביטוח",
  hotel: "צימרים",
  fruits: "פירות וירקות",
  jewelry: "תכשיטים",
  ambulance: "רפואה",
  general: "כללי",
};

const avatarEntries: [string, string, string][] = Object.entries(avatarMap)
  .filter(([key], idx, arr) => arr.findIndex(([, v]) => v === avatarMap[key]) === idx)
  .map(([key, src]) => [key, src, avatarLabels[key] || key]);

// Define required knowledge fields with templates
const KNOWLEDGE_FIELDS = [
  { key: "services", label: "שירותים / מוצרים", keywords: ["שירות", "מוצר", "שירותים", "מוצרים", "מחיר", "₪"],
    template: "שירותים / מוצרים:\n- [שם שירות/מוצר] — ₪[מחיר]\n- [שם שירות/מוצר] — ₪[מחיר]\n- [שם שירות/מוצר] — ₪[מחיר]" },
  { key: "hours", label: "שעות פעילות", keywords: ["שעות", "פעילות", "פתוח", "סגור", "א-ה", "ראשון", "שישי"],
    template: "שעות פעילות:\nא-ה: [שעה]-[שעה]\nשישי: [שעה]-[שעה]\nשבת: סגור / [שעה]-[שעה]" },
  { key: "address", label: "כתובת ומיקום", keywords: ["כתובת", "מיקום", "רחוב", "רח'", "עיר"],
    template: "כתובת: רח' [שם רחוב] [מספר], [עיר]\nחניה: [יש/אין חניה זמינה]" },
  { key: "phone", label: "טלפון ליצירת קשר", keywords: ["טלפון", "נייד", "050", "052", "053", "054", "055", "058", "03-", "02-", "04-", "08-", "09-"],
    template: "טלפון: [מספר טלפון]\nנייד: [מספר נייד]" },
  { key: "about", label: "אודות העסק", keywords: ["אודות", "על העסק", "הסיפור", "ניסיון", "שנות"],
    template: "אודות העסק:\n[תיאור קצר של העסק — מה אתם עושים, כמה שנות ניסיון, מה מייחד אתכם]" },
  { key: "faq", label: "שאלות נפוצות", keywords: ["שאלות", "FAQ", "תשובות", "האם", "?"],
    template: "שאלות נפוצות:\nשאלה: [שאלה נפוצה]?\nתשובה: [תשובה]\n\nשאלה: [שאלה נפוצה]?\nתשובה: [תשובה]" },
];

const BusinessSettingsTab = ({ business, plan = "basic", onUpdate, onLiveColorChange }: BusinessSettingsTabProps) => {
  const { user } = useAuth();
  const isAddBusinessSignup = user?.user_metadata?.signup_source === "add-business";
  const { toast } = useToast();
  const [name, setName] = useState(business.name);
  const [whatsapp, setWhatsapp] = useState(business.whatsapp_number);
  const [primaryColor, setPrimaryColor] = useState(business.primary_color);
  const [secondaryColor, setSecondaryColor] = useState(business.secondary_color);
  const [bgColor, setBgColor] = useState(business.background_color);
  const [textColor, setTextColor] = useState(business.text_color);
  const [welcomeMsg, setWelcomeMsg] = useState(business.welcome_message);
  const [exitMsg, setExitMsg] = useState(business.exit_intent_message);
  const [idleMsg, setIdleMsg] = useState(business.idle_reminder_message);
  const [logoPreview, setLogoPreview] = useState<string | null>(business.logo_url);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [siteUrl, setSiteUrl] = useState("");
  const [importing, setImporting] = useState(false);
  const [avatarVariant, setAvatarVariant] = useState((business as any).avatar_variant || "default");
  const [avatarDisplayMode, setAvatarDisplayMode] = useState<"logo" | "avatar" | "ai_avatar">((business as any).avatar_display_mode || "avatar");
  const [aiAvatarUrl, setAiAvatarUrl] = useState<string | null>((business as any).ai_avatar_url || null);
  const [aiSourceFile, setAiSourceFile] = useState<File | null>(null);
  const [aiSourcePreview, setAiSourcePreview] = useState<string | null>(null);
  const [aiContext, setAiContext] = useState((business as any).ai_context || "");
  const aiSourceInputRef = useRef<HTMLInputElement>(null);
  
  const [chatReopenMode, setChatReopenMode] = useState((business as any).chat_reopen_mode || "every_visit");
  const [chatReopenDelay, setChatReopenDelay] = useState<number>((business as any).chat_reopen_delay_minutes ?? 0);
  const [chatDisplayMode, setChatDisplayMode] = useState((business as any).chat_display_mode || "exit_intent");
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [knowledgeEditMode, setKnowledgeEditMode] = useState(false);
  const [generatingAvatar, setGeneratingAvatar] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const handleGenerateAiAvatar = async () => {
    if (!aiSourceFile && !aiSourcePreview) {
      toast({ title: "בחר תמונה קודם", variant: "destructive" });
      return;
    }
    setGeneratingAvatar(true);
    try {
      // Upload the source photo first if it's a local file
      let sourceUrl = aiSourcePreview;
      if (aiSourceFile) {
        const ext = aiSourceFile.name.split(".").pop() || "png";
        const path = `${business.owner_id}/source-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("logos").upload(path, aiSourceFile);
        if (upErr) throw upErr;
        const { data: { publicUrl } } = supabase.storage.from("logos").getPublicUrl(path);
        sourceUrl = publicUrl;
      }
      if (!sourceUrl) throw new Error("missing image");

      const { data, error } = await supabase.functions.invoke("generate-avatar-from-photo", {
        body: { imageUrl: sourceUrl, style: "3d" },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const blob = await (await fetch(data.imageDataUrl)).blob();
      const file = new File([blob], "ai-avatar.png", { type: blob.type || "image/png" });
      const path = `${business.owner_id}/ai-${Date.now()}.png`;
      const { error: upErr2 } = await supabase.storage.from("logos").upload(path, file);
      if (upErr2) throw upErr2;
      const { data: { publicUrl } } = supabase.storage.from("logos").getPublicUrl(path);

      setAiAvatarUrl(publicUrl);
      setAvatarDisplayMode("ai_avatar");
      toast({ title: "האווטר נוצר! ✨", description: "לחץ 'שמור הגדרות' לשמירה" });
    } catch (err: any) {
      toast({ title: "שגיאה ביצירת אווטר", description: err.message, variant: "destructive" });
    } finally {
      setGeneratingAvatar(false);
    }
  };

  // Auto-open interview for new customers (empty ai_context)
  const [autoInterviewTriggered, setAutoInterviewTriggered] = useState(false);
  useEffect(() => {
    if (!autoInterviewTriggered && !aiContext.trim()) {
      setAutoInterviewTriggered(true);
      // Small delay so the page renders first
      const t = setTimeout(() => setInterviewOpen(true), 500);
      return () => clearTimeout(t);
    }
  }, [aiContext, autoInterviewTriggered]);

  // Load website URL from subscription
  useEffect(() => {
    const loadWebsite = async () => {
      const { data } = await supabase
        .from("subscriptions")
        .select("customer_website")
        .eq("business_id", business.id)
        .single();
      if (data?.customer_website) setSiteUrl(data.customer_website);
    };
    loadWebsite();
  }, [business.id]);

  useEffect(() => {
    onLiveColorChange?.({ primary_color: primaryColor, secondary_color: secondaryColor, background_color: bgColor, text_color: textColor });
  }, [primaryColor, secondaryColor, bgColor, textColor, onLiveColorChange]);



  // Combined import: design + knowledge in one click
  const handleImportAll = async () => {
    if (!siteUrl.trim()) {
      toast({ title: "הכנס כתובת אתר", variant: "destructive" });
      return;
    }

    let url = siteUrl.trim();
    if (!url.startsWith("http")) url = "https://" + url;

    setImporting(true);
    try {
      const { data, error } = await supabase.functions.invoke("extract-site-colors", {
        body: { url, extractContent: true },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      // Apply design locally
      const newPrimary = data.primary_color;
      const newSecondary = data.secondary_color;
      const newBg = data.background_color;
      const newText = data.text_color;
      const newName = data.business_name || name;
      const newWelcome = data.welcome_message || welcomeMsg;
      const newExit = data.exit_intent_message || exitMsg;
      const newIdle = data.idle_reminder_message || idleMsg;
      const newLogo = data.logo_url || logoPreview;

      setPrimaryColor(newPrimary);
      setSecondaryColor(newSecondary);
      setBgColor(newBg);
      setTextColor(newText);
      setName(newName);
      setWelcomeMsg(newWelcome);
      setExitMsg(newExit);
      setIdleMsg(newIdle);
      if (data.logo_url) { setLogoPreview(data.logo_url); setAvatarDisplayMode("logo"); }

      // Apply knowledge
      let newContext = aiContext;
      if (data.ai_context) {
        newContext = aiContext ? aiContext + "\n\n--- מידע שיובא מהאתר ---\n" + data.ai_context : data.ai_context;
        setAiContext(newContext);
      }


      const parts = [];
      if (data.design_style) parts.push(`עיצוב: ${data.design_style}`);
      if (data.ai_context) parts.push("מאגר ידע יובא");
      toast({ title: "הנתונים יובאו בהצלחה! 🎨🧠", description: (parts.join(" • ") || "העיצוב יובא") + " — לחץ 'שמור הגדרות' לשמירה" });
    } catch (error: any) {
      toast({ title: "שגיאה בייבוא", description: error.message, variant: "destructive" });
    } finally {
      setImporting(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleAiSourceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiSourceFile(file);
    setAiSourcePreview(URL.createObjectURL(file));
    setAiAvatarUrl(null);
    e.target.value = "";
  };

  const handleSave = async () => {
    setSaving(true);
    let logoUrl = logoPreview ?? business.logo_url;

    if (logoFile) {
      const ext = logoFile.name.split(".").pop();
      const path = `${business.owner_id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("logos").upload(path, logoFile);
      if (uploadError) {
        toast({ title: "שגיאה בהעלאת הלוגו", variant: "destructive" });
        setSaving(false);
        return;
      }
      const { data: { publicUrl } } = supabase.storage.from("logos").getPublicUrl(path);
      logoUrl = publicUrl;
    }

    const updates = {
      name,
      whatsapp_number: whatsapp,
      primary_color: primaryColor,
      secondary_color: secondaryColor,
      background_color: bgColor,
      text_color: textColor,
      welcome_message: welcomeMsg,
      exit_intent_message: exitMsg,
      idle_reminder_message: idleMsg,
      logo_url: logoUrl,
      ai_avatar_url: aiAvatarUrl,
      avatar_variant: avatarVariant,
      avatar_display_mode: avatarDisplayMode,
      ai_context: aiContext,
      chat_reopen_mode: chatReopenMode,
      chat_reopen_delay_minutes: chatReopenDelay,
      chat_display_mode: chatDisplayMode,
    };

    const { error } = await supabase
      .from("businesses")
      .update(updates as any)
      .eq("id", business.id);

    setSaving(false);
    if (error) {
      toast({ title: "שגיאה בשמירה", variant: "destructive" });
      return;
    }
    toast({ title: "ההגדרות נשמרו בהצלחה! ✅" });
    onUpdate({ ...updates, logo_url: logoUrl } as any);
  };

  return (
    <div className="space-y-5 max-w-xl" dir="rtl">
      <div>
        <label className="text-sm font-medium mb-1 block">שם העסק / שם הצ'אט</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="שם העסק" />
      </div>

      <div>
        <label className="text-sm font-medium mb-1 block">מספר WhatsApp</label>
        <Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="972501234567" dir="ltr" />
      </div>

      {/* Combined: Website URL + Import Design & Knowledge */}
      <div className="bg-muted/50 rounded-xl border border-border p-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <label className="text-sm font-bold">ייבוא מהאתר</label>
        </div>
        <p className="text-xs text-muted-foreground mb-3">הכנס כתובת אתר ונייבא אוטומטית: עיצוב, צבעים, לוגו, הודעות <strong>ומאגר ידע</strong> לצ'אט</p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Globe className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="www.example.com"
              dir="ltr"
              className="pr-9"
            />
          </div>
          <Button
            onClick={handleImportAll}
            disabled={importing || !siteUrl.trim()}
            variant="outline"
            className="gap-2 min-w-[140px]"
          >
            {importing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                מייבא...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                ייבא עיצוב + מידע
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Avatar picker — 3 options */}
      <div className="bg-muted/50 rounded-xl border border-border p-4">
        <label className="text-sm font-bold mb-1 block">אווטאר הצ׳אט שלך 🎭</label>
        <p className="text-xs text-muted-foreground mb-4">
          בחר מה יופיע ליד כל הודעה בצ׳אט — לוגו, אווטאר מוכן, או אווטאר מותאם אישית מתמונה שלך
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Option 1 — Logo */}
          <button
            type="button"
            onClick={() => setAvatarDisplayMode("logo")}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all cursor-pointer text-center ${
              avatarDisplayMode === "logo" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
            }`}
          >
            <span className="text-xs font-semibold text-muted-foreground">אפשרות 1 — לוגו</span>
            {logoPreview ? (
              <img src={logoPreview} alt="Logo" className="w-20 h-20 rounded-2xl object-cover border border-border shadow-sm" />
            ) : (
              <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-border flex items-center justify-center bg-background">
                <Upload className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border cursor-pointer hover:bg-muted transition-colors text-xs font-medium" onClick={(e) => e.stopPropagation()}>
              <Upload className="w-3.5 h-3.5" /> העלה לוגו
              <input type="file" accept="image/*" onChange={(e) => { handleLogoChange(e); setAvatarDisplayMode("logo"); }} className="hidden" />
            </label>
            {avatarDisplayMode === "logo" && (
              <span className="text-[10px] text-primary font-bold">✓ פעיל</span>
            )}
          </button>

          {/* Option 2 — Preset avatar */}
          <button
            type="button"
            onClick={() => setAvatarDisplayMode("avatar")}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all cursor-pointer text-center ${
              avatarDisplayMode === "avatar" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
            }`}
          >
            <span className="text-xs font-semibold text-muted-foreground">אפשרות 2 — אווטאר רגיל</span>
            <div className="flex flex-wrap justify-center gap-2 mt-1">
              {getVariantsForType(business.business_type).map(({ key, label, src }) => {
                const isSelected = avatarVariant === key;
                return (
                  <div
                    key={key}
                    onClick={(e) => { e.stopPropagation(); setAvatarVariant(key); setAvatarDisplayMode("avatar"); }}
                    className={`group relative flex flex-col items-center gap-1 p-1.5 rounded-xl transition-all cursor-pointer ${
                      isSelected ? "ring-2 ring-primary bg-primary/10 scale-105" : "hover:bg-muted/80 hover:scale-105"
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl overflow-hidden shadow-sm border-2 ${
                      isSelected ? "border-primary" : "border-transparent"
                    }`}>
                      <img src={src} alt={label} className="w-full h-full object-cover" loading="lazy" />
                    </div>
                    <span className="text-[10px] font-medium">{label}</span>
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {avatarDisplayMode === "avatar" && (
              <span className="text-[10px] text-primary font-bold">✓ פעיל</span>
            )}
          </button>

          {/* Option 3 — AI avatar from photo */}
          <div
            onClick={() => aiAvatarUrl && setAvatarDisplayMode("ai_avatar")}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all cursor-pointer text-center ${
              avatarDisplayMode === "ai_avatar" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
            }`}
          >
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-primary" /> אפשרות 3 — אווטאר AI מהתמונה שלך
            </span>
            {aiAvatarUrl ? (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setZoomImage(aiAvatarUrl); }}
                className="relative group/zoom"
                title="לחץ להגדלה"
              >
                <img src={aiAvatarUrl} alt="AI Avatar" className="w-20 h-20 rounded-2xl object-cover border border-border shadow-sm" />
                <div className="absolute inset-0 rounded-2xl bg-black/0 group-hover/zoom:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover/zoom:opacity-100">
                  <ZoomIn className="w-5 h-5 text-white" />
                </div>
              </button>
            ) : aiSourcePreview ? (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setZoomImage(aiSourcePreview); }}
                className="relative group/zoom"
                title="לחץ להגדלה"
              >
                <img src={aiSourcePreview} alt="Source" className="w-20 h-20 rounded-2xl object-cover border-2 border-dashed border-border opacity-70" />
                <div className="absolute inset-0 rounded-2xl bg-black/0 group-hover/zoom:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover/zoom:opacity-100">
                  <ZoomIn className="w-5 h-5 text-white" />
                </div>
              </button>
            ) : (
              <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-border flex items-center justify-center bg-background">
                <Sparkles className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
            <div className="flex flex-col gap-1.5 w-full" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => aiSourceInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-border cursor-pointer hover:bg-muted transition-colors text-xs font-medium"
              >
                <Upload className="w-3.5 h-3.5" />
                {aiSourceFile || aiSourcePreview ? "החלף תמונה" : "בחר תמונה"}
              </button>
              <input
                ref={aiSourceInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAiSourceChange}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleGenerateAiAvatar(); }}
                disabled={generatingAvatar || (!aiSourceFile && !aiSourcePreview)}
                className="gap-1.5 text-xs h-8"
              >
                {generatingAvatar ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin" /> יוצר...</>
                ) : (
                  <><Sparkles className="w-3.5 h-3.5" /> צור אווטר AI</>
                )}
              </Button>
            </div>
            {avatarDisplayMode === "ai_avatar" && aiAvatarUrl && (
              <span className="text-[10px] text-primary font-bold">✓ פעיל</span>
            )}
            {!aiAvatarUrl && (
              <span className="text-[10px] text-muted-foreground">בחר תמונה ולחץ "צור אווטר AI"</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium mb-1 block">צבע ראשי</label>
          <div className="flex items-center gap-2">
            <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} dir="ltr" className="flex-1" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">צבע משני</label>
          <div className="flex items-center gap-2">
            <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            <Input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} dir="ltr" className="flex-1" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">צבע רקע</label>
          <div className="flex items-center gap-2">
            <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} dir="ltr" className="flex-1" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">צבע טקסט</label>
          <div className="flex items-center gap-2">
            <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
            <Input value={textColor} onChange={(e) => setTextColor(e.target.value)} dir="ltr" className="flex-1" />
          </div>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium mb-1 block">הודעת פתיחה</label>
        <Textarea value={welcomeMsg} onChange={(e) => setWelcomeMsg(e.target.value)} rows={2} />
      </div>
      <div>
        <label className="text-sm font-medium mb-1 block">הודעת נטישה (Exit Intent)</label>
        <Textarea value={exitMsg} onChange={(e) => setExitMsg(e.target.value)} rows={2} />
      </div>
      <div>
        <label className="text-sm font-medium mb-1 block">הודעת תזכורת (Idle)</label>
        <Textarea value={idleMsg} onChange={(e) => setIdleMsg(e.target.value)} rows={2} />
      </div>

      {/* Chat Display Mode */}
      <div className="bg-muted/50 rounded-xl border border-border p-4">
        <div className="flex items-center gap-2 mb-2">
          <MessageCircle className="w-4 h-4 text-primary" />
          <label className="text-sm font-bold">מצב הצ׳אט באתר 💬</label>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          בחר איך הצ׳אט יתנהג באתר שלך
        </p>
        <div className="space-y-2">
          {[
            {
              value: "exit_intent",
              title: "🚪 Exit Mode",
              subtitle: "ברירת מחדל",
              desc: "מופיע רק כשמשתמש עומד לעזוב את האתר",
              minPlan: "basic",
              planLabel: "חינמית",
            },
            {
              value: "always_on",
              title: "💬 Always On",
              subtitle: "צ׳אט קבוע",
              desc: "הצ׳אט תמיד זמין באתר — כפתור קבוע בפינה",
              minPlan: "pro",
              planLabel: "Pro",
            },
            {
              value: "smart",
              title: "🔥 Smart Mode",
              subtitle: "הכי חזק",
              desc: "מופיע לפי התנהגות: זמן באתר, גלילה, חוסר פעילות וכוונת יציאה",
              minPlan: "premium",
              planLabel: "Premium",
            },
          ].map((mode) => {
            const planOrder = ["basic", "pro", "premium"];
            const userPlanIdx = planOrder.indexOf(plan);
            const modePlanIdx = planOrder.indexOf(mode.minPlan);
            const isLocked = !isAddBusinessSignup && userPlanIdx < modePlanIdx;

            return (
              <button
                key={mode.value}
                type="button"
                onClick={() => !isLocked && setChatDisplayMode(mode.value)}
                className={`w-full text-right p-3 rounded-lg border-2 transition-all ${
                  isLocked
                    ? "border-border opacity-60 cursor-not-allowed"
                    : chatDisplayMode === mode.value
                      ? "border-primary bg-primary/5 cursor-pointer"
                      : "border-border hover:border-primary/30 hover:bg-muted/50 cursor-pointer"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{mode.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                      {mode.subtitle}
                    </span>
                    {isLocked && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 font-semibold flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        חבילת {mode.planLabel}
                      </span>
                    )}
                  </div>
                  {!isLocked && chatDisplayMode === mode.value && (
                    <Check className="w-4 h-4 text-primary shrink-0" />
                  )}
                  {isLocked && (
                    <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{mode.desc}</p>
                {isLocked && (
                  <a href="/upgrade" className="text-[11px] text-primary hover:underline mt-1 inline-block">
                    שדרג חבילה לפתיחת מצב זה →
                  </a>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat frequency / reopen settings */}
      <div className="bg-muted/50 rounded-xl border border-border p-4">
        <div className="flex items-center gap-2 mb-2">
          <MessageCircle className="w-4 h-4 text-primary" />
          <label className="text-sm font-bold">תדירות הצ׳אט 🔄</label>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          קבע מתי הפופאפ והצ׳אט יופיעו שוב ללקוח אחרי שסוגר אותם
        </p>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium mb-1 block">מתי להציג שוב?</label>
            <Select value={chatReopenMode} onValueChange={(v) => { setChatReopenMode(v); if (v === "every_visit") setChatReopenDelay(0); }}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="every_visit">בכל ביקור מחדש (ברירת מחדל)</SelectItem>
                <SelectItem value="once_per_session">פעם אחת בלבד בכל סשן</SelectItem>
                <SelectItem value="once_per_day">פעם אחת ביום</SelectItem>
                <SelectItem value="delay_minutes">אחרי זמן המתנה מוגדר</SelectItem>
                <SelectItem value="never_after_close">לעולם לא אחרי סגירה (רק בכניסה ראשונה)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {chatReopenMode === "delay_minutes" && (
            <div>
              <label className="text-xs font-medium mb-1 block">זמן המתנה (בדקות) לפני הצגה חוזרת</label>
              <Input
                type="number"
                min={1}
                max={1440}
                value={chatReopenDelay}
                onChange={(e) => setChatReopenDelay(Math.max(1, parseInt(e.target.value) || 1))}
                dir="ltr"
                className="w-32"
              />
            </div>
          )}
        </div>
      </div>

      {/* AI Knowledge Base with missing info indicators */}
      <div className="bg-muted/50 rounded-xl border border-border p-4">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-4 h-4 text-primary" />
          <label className="text-sm font-bold">מאגר הידע של הצ'אט 🧠</label>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          כתוב כאן את כל המידע שהצ'אט צריך לדעת על העסק שלך.
          ככל שתכתוב יותר מידע, ככה הצ'אט יהיה חכם יותר!
        </p>

        {aiContext.trim() && !knowledgeEditMode ? (
          /* Read-only view of existing knowledge */
          <div>
            <div className="bg-background rounded-lg border border-border p-3 mb-3 max-h-48 overflow-y-auto">
              <pre className="text-sm text-foreground whitespace-pre-wrap font-sans leading-relaxed">{aiContext}</pre>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => setKnowledgeEditMode(true)}
              >
                <Brain className="w-4 h-4" />
                ערוך ידנית
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => setInterviewOpen(true)}
              >
                <MessageSquare className="w-4 h-4" />
                מלא שאלון מחדש
              </Button>
            </div>
          </div>
        ) : (
          /* Edit mode or empty state */
          <div>
            {!aiContext.trim() && (
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2 mb-3"
                onClick={() => setInterviewOpen(true)}
              >
                <MessageSquare className="w-4 h-4" />
                לחץ לשאלון למילוי מידע
              </Button>
            )}

            <Textarea
              value={aiContext}
              onChange={(e) => setAiContext(e.target.value)}
              rows={8}
              placeholder={`דוגמה:\n\nשעות פעילות: א-ה 9:00-18:00, ו 9:00-13:00\n\nשירותים:\n- תספורת גברים ₪60\n- תספורת נשים ₪120-₪180\n- צביעה ₪200-₪350\n\nשאלות נפוצות:\n- האם צריך תור? כן, מומלץ לקבוע תור מראש\n- יש חניה? כן, חניה חינם ברחוב\n- כתובת: רח' הרצל 15, תל אביב`}
            />

            {knowledgeEditMode && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 text-xs"
                onClick={() => setKnowledgeEditMode(false)}
              >
                סיים עריכה
              </Button>
            )}
          </div>
        )}

        <KnowledgeInterviewDialog
          open={interviewOpen}
          onOpenChange={setInterviewOpen}
          missingFields={KNOWLEDGE_FIELDS}
          onComplete={(text) => {
            if (text.trim()) {
              setAiContext(prev => prev ? prev + "\n\n" + text : text);
              toast({ title: "המידע נוסף למאגר הידע בהצלחה! ✅", description: "לחץ 'שמור הגדרות' לסיום" });
            }
            setInterviewOpen(false);
            setKnowledgeEditMode(false);
          }}
        />
      </div>

      <Button onClick={handleSave} disabled={saving} className="gradient-cta text-primary-foreground w-full h-11">
        {saving ? "שומר..." : "שמור הגדרות"}
      </Button>

      <Dialog open={!!zoomImage} onOpenChange={(open) => !open && setZoomImage(null)}>
        <DialogContent className="max-w-2xl p-4" dir="rtl">
          <DialogTitle className="text-base">תצוגה מוגדלת של האווטר</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {aiAvatarUrl && aiSourcePreview ? "השווה בין התמונה המקורית לאווטר שנוצר" : "לחץ מחוץ לחלון לסגירה"}
          </DialogDescription>

          {aiAvatarUrl && aiSourcePreview ? (
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground">תמונה מקורית</span>
                <img src={aiSourcePreview} alt="Original" className="w-full max-h-[60vh] object-contain rounded-xl border border-border bg-muted" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-semibold text-primary">אווטר שנוצר ✨</span>
                <img src={aiAvatarUrl} alt="AI Avatar" className="w-full max-h-[60vh] object-contain rounded-xl border-2 border-primary/30 bg-muted" />
              </div>
            </div>
          ) : (
            <div className="flex justify-center mt-2">
              <img src={zoomImage || ""} alt="Zoom" className="max-w-full max-h-[70vh] object-contain rounded-xl border border-border bg-muted" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BusinessSettingsTab;
