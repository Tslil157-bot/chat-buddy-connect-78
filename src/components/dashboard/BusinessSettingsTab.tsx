import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Upload, Globe, Sparkles, Loader2, Check, Brain, RefreshCw } from "lucide-react";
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
  const [extracting, setExtracting] = useState(false);
  const [avatarVariant, setAvatarVariant] = useState((business as any).avatar_variant || "default");
  const [aiContext, setAiContext] = useState((business as any).ai_context || "");
  const [scrapingContext, setScrapingContext] = useState(false);
  // Push color changes to parent in real-time for live preview
  useEffect(() => {
    onLiveColorChange?.({ primary_color: primaryColor, secondary_color: secondaryColor, background_color: bgColor, text_color: textColor });
  }, [primaryColor, secondaryColor, bgColor, textColor, onLiveColorChange]);

  const handleExtractColors = async () => {
    if (!siteUrl.trim()) {
      toast({ title: "הכנס כתובת אתר", variant: "destructive" });
      return;
    }

    let url = siteUrl.trim();
    if (!url.startsWith("http")) url = "https://" + url;

    setExtracting(true);
    try {
      const { data, error } = await supabase.functions.invoke("extract-site-colors", {
        body: { url },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setPrimaryColor(data.primary_color);
      setSecondaryColor(data.secondary_color);
      setBgColor(data.background_color);
      setTextColor(data.text_color);

      // Apply branding & content
      if (data.business_name) setName(data.business_name);
      if (data.welcome_message) setWelcomeMsg(data.welcome_message);
      if (data.exit_intent_message) setExitMsg(data.exit_intent_message);
      if (data.idle_reminder_message) setIdleMsg(data.idle_reminder_message);
      if (data.logo_url) setLogoPreview(data.logo_url);

      const description = data.design_style ? `סגנון: ${data.design_style}` : "הצבעים הותאמו לפי עיצוב האתר שלך";
      toast({ title: "העיצוב יובא בהצלחה! 🎨", description });
    } catch (error: any) {
      toast({ title: "שגיאה בייבוא עיצוב", description: error.message, variant: "destructive" });
    } finally {
      setExtracting(false);
    }
  };

  const handleScrapeForContext = async () => {
    const url = siteUrl.trim() || (business as any).customer_website;
    if (!url) {
      toast({ title: "הכנס כתובת אתר קודם", variant: "destructive" });
      return;
    }

    let formattedUrl = url;
    if (!formattedUrl.startsWith("http")) formattedUrl = "https://" + formattedUrl;

    setScrapingContext(true);
    try {
      const { data, error } = await supabase.functions.invoke("extract-site-colors", {
        body: { url: formattedUrl, extractContent: true },
      });

      if (error) throw error;
      if (data?.ai_context) {
        setAiContext((prev: string) => prev ? prev + "\n\n--- מידע שיובא מהאתר ---\n" + data.ai_context : data.ai_context);
        toast({ title: "תוכן האתר יובא בהצלחה! 🧠" });
      } else {
        toast({ title: "לא הצלחנו לחלץ תוכן מהאתר", variant: "destructive" });
      }
    } catch (error: any) {
      toast({ title: "שגיאה בסריקת האתר", description: error.message, variant: "destructive" });
    } finally {
      setScrapingContext(false);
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
      ai_context: aiContext,
    };

    const { error } = await supabase
      .from("businesses")
      .update(updates)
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

      <div>
        <label className="text-sm font-medium mb-1 block">לוגו</label>
        <div className="flex items-center gap-3">
          {logoPreview && (
            <img src={logoPreview} alt="Logo" className="w-14 h-14 rounded-lg object-cover border border-border" />
          )}
          <label className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border cursor-pointer hover:bg-muted transition-colors text-sm">
            <Upload className="w-4 h-4" /> העלה לוגו
            <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
          </label>
        </div>
      </div>

      {/* Avatar picker - only show relevant avatar for business type */}
      <div className="bg-muted/50 rounded-xl border border-border p-4">
        <label className="text-sm font-bold mb-1 block">אווטאר הצ׳אט שלך 🎭</label>
        <p className="text-xs text-muted-foreground mb-4">
          העלה לוגו משלך <strong>או</strong> בחר אווטאר שמותאם לתחום שלך — הוא יופיע ליד כל הודעה בצ׳אט
        </p>

        <div className="flex items-start gap-6">
          {/* Option 1: Logo upload */}
          <div className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
            logoPreview ? "border-primary bg-primary/5" : "border-dashed border-border"
          }`}>
            <span className="text-xs font-semibold text-muted-foreground mb-1">אפשרות 1 — לוגו</span>
            {logoPreview ? (
              <img src={logoPreview} alt="Logo" className="w-20 h-20 rounded-2xl object-cover border border-border shadow-sm" />
            ) : (
              <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-border flex items-center justify-center bg-background">
                <Upload className="w-6 h-6 text-muted-foreground" />
              </div>
            )}
            <label className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border cursor-pointer hover:bg-muted transition-colors text-sm font-medium">
              <Upload className="w-4 h-4" /> העלה לוגו
              <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
            </label>
            {logoPreview && (
              <span className="text-[10px] text-primary font-bold">✓ לוגו נבחר</span>
            )}
          </div>

          {/* Divider */}
          <div className="flex flex-col items-center gap-1 pt-8">
            <div className="w-px h-8 bg-border" />
            <span className="text-xs font-bold text-muted-foreground">או</span>
            <div className="w-px h-8 bg-border" />
          </div>

          {/* Option 2: Category avatar variants */}
          <div className={`flex-1 flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${
            !logoPreview ? "border-primary bg-primary/5" : "border-border"
          }`}>
            <span className="text-xs font-semibold text-muted-foreground mb-1">אפשרות 2 — בחר אווטאר</span>
            
            <div className="flex flex-wrap justify-center gap-3">
              {getVariantsForType(business.business_type).map(({ key, label, src }) => {
                const isSelected = avatarVariant === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAvatarVariant(key)}
                    className={`group relative flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${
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
                  </button>
                );
              })}
            </div>

            {!logoPreview && (
              <span className="text-[10px] text-primary font-bold">✓ אווטאר פעיל</span>
            )}
          </div>
        </div>
      </div>

      {/* Auto-extract colors from website */}
      <div className="bg-muted/50 rounded-xl border border-border p-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <label className="text-sm font-bold">ייבוא עיצוב מאתר</label>
        </div>
        <p className="text-xs text-muted-foreground mb-3">הכנס כתובת אתר ונייבא את העיצוב המלא שלו אוטומטית — צבעים, שם העסק, הודעות ולוגו</p>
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
            onClick={handleExtractColors}
            disabled={extracting}
            variant="outline"
            className="gap-2 min-w-[120px]"
          >
            {extracting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                מייבא...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                ייבא עיצוב
              </>
            )}
          </Button>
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

      {/* AI Knowledge Base */}
      <div className="bg-muted/50 rounded-xl border border-border p-4">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-4 h-4 text-primary" />
          <label className="text-sm font-bold">מאגר הידע של הצ'אט 🧠</label>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          כתוב כאן את כל המידע שהצ'אט צריך לדעת על העסק שלך — שירותים, מחירים, שעות פעילות, שאלות נפוצות, הטבות מיוחדות וכל דבר שהלקוחות שואלים.
          ככל שתכתוב יותר מידע, ככה הצ'אט יהיה חכם יותר ויענה טוב יותר!
        </p>
        <Textarea
          value={aiContext}
          onChange={(e) => setAiContext(e.target.value)}
          rows={8}
          placeholder={`דוגמה:\n\nשעות פעילות: א-ה 9:00-18:00, ו 9:00-13:00\n\nשירותים:\n- תספורת גברים ₪60\n- תספורת נשים ₪120-₪180\n- צביעה ₪200-₪350\n\nשאלות נפוצות:\n- האם צריך תור? כן, מומלץ לקבוע תור מראש\n- יש חניה? כן, חניה חינם ברחוב\n- כתובת: רח' הרצל 15, תל אביב`}
          className="mb-3"
        />
        <Button
          onClick={handleScrapeForContext}
          disabled={scrapingContext || !siteUrl.trim()}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          {scrapingContext ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              סורק את האתר...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              ייבא מידע מהאתר אוטומטית
            </>
          )}
        </Button>
        {!siteUrl.trim() && (
          <p className="text-[10px] text-muted-foreground mt-1">הכנס כתובת אתר למעלה כדי לייבא מידע אוטומטית</p>
        )}
      </div>

      <Button onClick={handleSave} disabled={saving} className="gradient-cta text-primary-foreground w-full h-11">
        {saving ? "שומר..." : "שמור הגדרות"}
      </Button>
    </div>
  );
};

export default BusinessSettingsTab;
