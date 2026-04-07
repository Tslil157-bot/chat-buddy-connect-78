import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Upload, Globe, Sparkles, Loader2, Check, Brain, AlertCircle, MessageCircle, MessageSquare, RefreshCw } from "lucide-react";
import KnowledgeInterviewDialog from "@/components/dashboard/KnowledgeInterviewDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Database } from "@/integrations/supabase/types";
import { avatarMap, getVariantsForType, variantLabels } from "@/components/chat/CategoryAvatar";

type Business = Database["public"]["Tables"]["businesses"]["Row"];

interface BusinessSettingsTabProps {
  business: Business;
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

const BusinessSettingsTab = ({ business, onUpdate, onLiveColorChange }: BusinessSettingsTabProps) => {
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
  const [avatarDisplayMode, setAvatarDisplayMode] = useState<"logo" | "avatar">((business as any).avatar_display_mode || "avatar");
  const [aiContext, setAiContext] = useState((business as any).ai_context || "");
  const [serverFoundFields, setServerFoundFields] = useState<string[] | null>(null);
  const [chatReopenMode, setChatReopenMode] = useState((business as any).chat_reopen_mode || "every_visit");
  const [chatReopenDelay, setChatReopenDelay] = useState<number>((business as any).chat_reopen_delay_minutes ?? 0);
  const [chatDisplayMode, setChatDisplayMode] = useState((business as any).chat_display_mode || "exit_intent");
  const [interviewOpen, setInterviewOpen] = useState(false);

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

  const { foundFields, missingFieldObjects } = useMemo(() => {
    if (serverFoundFields) {
      const found = KNOWLEDGE_FIELDS.filter(f => serverFoundFields.includes(f.key)).map(f => f.label);
      const missing = KNOWLEDGE_FIELDS.filter(f => !serverFoundFields.includes(f.key));
      return { foundFields: found, missingFieldObjects: missing };
    }
    if (!aiContext.trim()) return { foundFields: [] as string[], missingFieldObjects: KNOWLEDGE_FIELDS };
    const found: string[] = [];
    const missing: typeof KNOWLEDGE_FIELDS = [];
    KNOWLEDGE_FIELDS.forEach(field => {
      if (field.keywords.some(kw => aiContext.includes(kw))) {
        found.push(field.label);
      } else {
        missing.push(field);
      }
    });
    return { foundFields: found, missingFieldObjects: missing };
  }, [aiContext, serverFoundFields]);

  const handleAddTemplate = (field: typeof KNOWLEDGE_FIELDS[0]) => {
    setAiContext(prev => prev ? prev + "\n\n" + field.template : field.template);
    toast({ title: `תבנית "${field.label}" נוספה למאגר הידע ✏️`, description: "ערוך את הפרטים בהתאם לעסק שלך" });
  };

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

      // Use server-provided found_fields for accurate detection
      if (data.found_fields) {
        setServerFoundFields(data.found_fields);
      }

      // Auto-save to database so data persists on refresh
      const updates = {
        name: newName,
        primary_color: newPrimary,
        secondary_color: newSecondary,
        background_color: newBg,
        text_color: newText,
        welcome_message: newWelcome,
        exit_intent_message: newExit,
        idle_reminder_message: newIdle,
        logo_url: newLogo,
        ai_context: newContext,
      };

      const { error: saveError } = await supabase
        .from("businesses")
        .update(updates)
        .eq("id", business.id);

      if (saveError) {
        console.error("Auto-save error:", saveError);
      } else {
        onUpdate(updates);
      }

      const parts = [];
      if (data.design_style) parts.push(`עיצוב: ${data.design_style}`);
      if (data.ai_context) parts.push("מאגר ידע יובא");
      toast({ title: "הייבוא נשמר בהצלחה! 🎨🧠", description: parts.join(" • ") || "העיצוב יובא" });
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

  const handleSave = async () => {
    setSaving(true);
    let logoUrl = business.logo_url;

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
    onUpdate({ ...updates, logo_url: logoUrl });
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

      {/* Avatar picker */}
      <div className="bg-muted/50 rounded-xl border border-border p-4">
        <label className="text-sm font-bold mb-1 block">אווטאר הצ׳אט שלך 🎭</label>
        <p className="text-xs text-muted-foreground mb-4">
          העלה לוגו משלך <strong>או</strong> בחר אווטאר שמותאם לתחום שלך — הוא יופיע ליד כל הודעה בצ׳אט
        </p>

        <div className="flex items-start gap-6">
          <button
            type="button"
            onClick={() => setAvatarDisplayMode("logo")}
            className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all cursor-pointer ${
              avatarDisplayMode === "logo" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
            }`}
          >
            <span className="text-xs font-semibold text-muted-foreground mb-1">אפשרות 1 — לוגו</span>
            {logoPreview ? (
              <img src={logoPreview} alt="Logo" className="w-20 h-20 rounded-2xl object-cover border border-border shadow-sm" />
            ) : (
              <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-border flex items-center justify-center bg-background">
                <Upload className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
            <label className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border cursor-pointer hover:bg-muted transition-colors text-sm font-medium" onClick={(e) => e.stopPropagation()}>
              <Upload className="w-4 h-4" /> העלה לוגו
              <input type="file" accept="image/*" onChange={(e) => { handleLogoChange(e); setAvatarDisplayMode("logo"); }} className="hidden" />
            </label>
            {avatarDisplayMode === "logo" && (
              <span className="text-[10px] text-primary font-bold">✓ לוגו פעיל</span>
            )}
          </button>

          <div className="flex flex-col items-center gap-1 pt-8">
            <div className="w-px h-8 bg-border" />
            <span className="text-xs font-bold text-muted-foreground">או</span>
            <div className="w-px h-8 bg-border" />
          </div>

          <button
            type="button"
            onClick={() => setAvatarDisplayMode("avatar")}
            className={`flex-1 flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${
              avatarDisplayMode === "avatar" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
            }`}
          >
            <span className="text-xs font-semibold text-muted-foreground mb-1">אפשרות 2 — בחר אווטאר</span>
            
            <div className="flex flex-wrap justify-center gap-3">
              {getVariantsForType(business.business_type).map(({ key, label, src }) => {
                const isSelected = avatarVariant === key;
                return (
                  <div
                    key={key}
                    onClick={(e) => { e.stopPropagation(); setAvatarVariant(key); setAvatarDisplayMode("avatar"); }}
                    className={`group relative flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all cursor-pointer ${
                      isSelected
                        ? "ring-2 ring-primary bg-primary/10 scale-105"
                        : "hover:bg-muted/80 hover:scale-105"
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-2xl overflow-hidden shadow-sm border-2 transition-all ${
                      isSelected ? "border-primary" : "border-transparent group-hover:border-primary/30"
                    }`}>
                      <img
                        src={src}
                        alt={label}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <span className="text-[11px] font-medium text-foreground">{label}</span>
                    {isSelected && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {avatarDisplayMode === "avatar" && (
              <span className="text-[10px] text-primary font-bold">✓ אווטאר פעיל</span>
            )}
          </button>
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
            },
            {
              value: "always_on",
              title: "💬 Always On",
              subtitle: "צ׳אט קבוע",
              desc: "הצ׳אט תמיד זמין באתר — כפתור קבוע בפינה",
            },
            {
              value: "smart",
              title: "🔥 Smart Mode",
              subtitle: "הכי חזק",
              desc: "מופיע לפי התנהגות: זמן באתר, גלילה, חוסר פעילות וכוונת יציאה",
            },
          ].map((mode) => (
            <button
              key={mode.value}
              type="button"
              onClick={() => setChatDisplayMode(mode.value)}
              className={`w-full text-right p-3 rounded-lg border-2 transition-all cursor-pointer ${
                chatDisplayMode === mode.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/30 hover:bg-muted/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{mode.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                    {mode.subtitle}
                  </span>
                </div>
                {chatDisplayMode === mode.value && (
                  <Check className="w-4 h-4 text-primary shrink-0" />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{mode.desc}</p>
            </button>
          ))}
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

        {/* Found info */}
        {foundFields.length > 0 && (
          <div className="mb-3 p-3 rounded-lg border border-green-500/30 bg-green-500/5">
            <div className="flex items-center gap-2 mb-2">
              <Check className="w-4 h-4 text-green-500 shrink-0" />
              <span className="text-xs font-bold text-green-600 dark:text-green-400">מידע שזוהה מהאתר:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {foundFields.map(field => (
                <span
                  key={field}
                  className="text-[11px] px-2 py-0.5 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20"
                >
                  ✓ {field}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Missing info - clickable tags */}
        {missingFieldObjects.length > 0 && (
          <div className="mb-3 p-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-500 shrink-0" />
                <span className="text-xs font-bold text-yellow-600 dark:text-yellow-400">מידע חסר — מלא אותו בקלות 👇</span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 border-yellow-500/30 hover:bg-yellow-500/10"
              onClick={() => setInterviewOpen(true)}
            >
              <MessageSquare className="w-4 h-4" />
              מלא מידע בשיחה קצרה ({missingFieldObjects.length} שדות)
            </Button>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {missingFieldObjects.map(field => (
                <button
                  key={field.key}
                  type="button"
                  onClick={() => handleAddTemplate(field)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/20 hover:bg-yellow-500/20 hover:scale-105 transition-all cursor-pointer"
                >
                  + {field.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {missingFieldObjects.length === 0 && aiContext.trim() && (
          <div className="mb-3 p-2 rounded-lg border border-green-500/30 bg-green-500/5 flex items-center gap-2">
            <Check className="w-4 h-4 text-green-500" />
            <span className="text-xs font-bold text-green-600 dark:text-green-400">מאגר הידע מלא! הצ'אט שלך מוכן 🎉</span>
          </div>
        )}

        <Textarea
          value={aiContext}
          onChange={(e) => setAiContext(e.target.value)}
          rows={8}
          placeholder={`דוגמה:\n\nשעות פעילות: א-ה 9:00-18:00, ו 9:00-13:00\n\nשירותים:\n- תספורת גברים ₪60\n- תספורת נשים ₪120-₪180\n- צביעה ₪200-₪350\n\nשאלות נפוצות:\n- האם צריך תור? כן, מומלץ לקבוע תור מראש\n- יש חניה? כן, חניה חינם ברחוב\n- כתובת: רח' הרצל 15, תל אביב`}
        />

        {/* Re-import hint */}
        <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
          <RefreshCw className="w-3 h-3" />
          עדכנת את האתר? לחץ שוב על "ייבא עיצוב + מידע" למעלה כדי לסנכרן את המידע
        </p>
      </div>

      <KnowledgeInterviewDialog
        open={interviewOpen}
        onOpenChange={setInterviewOpen}
        missingFields={missingFieldObjects}
        onComplete={(text) => {
          if (text.trim()) {
            setAiContext(prev => prev ? prev + "\n\n" + text : text);
            toast({ title: "המידע נוסף למאגר הידע בהצלחה! ✅", description: "לחץ 'שמור הגדרות' לסיום" });
          }
          setInterviewOpen(false);
        }}
      />

      <Button onClick={handleSave} disabled={saving} className="gradient-cta text-primary-foreground w-full h-11">
        {saving ? "שומר..." : "שמור הגדרות"}
      </Button>
    </div>
  );
};

export default BusinessSettingsTab;
