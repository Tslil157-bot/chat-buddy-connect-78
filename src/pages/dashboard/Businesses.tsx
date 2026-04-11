import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCategories } from "@/hooks/useCategories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Eye, EyeOff, Upload, MessageSquare, Store, Globe, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Database } from "@/integrations/supabase/types";

type Business = Database["public"]["Tables"]["businesses"]["Row"] & {
  owner_email?: string;
};

// Categories are now loaded dynamically from the database

const Businesses = () => {
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { categories } = useCategories();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBiz, setEditingBiz] = useState<Business | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [businessType, setBusinessType] = useState("general");
  const [primaryColor, setPrimaryColor] = useState("#7c3aed");
  const [secondaryColor, setSecondaryColor] = useState("#ec4899");
  const [bgColor, setBgColor] = useState("#0f0f11");
  const [textColor, setTextColor] = useState("#f2f2f2");
  const [welcomeMsg, setWelcomeMsg] = useState("שלום! 👋 איך אפשר לעזור?");
  const [exitMsg, setExitMsg] = useState("חכה! יש לנו הצעה מיוחדת בשבילך 🎁");
  const [idleMsg, setIdleMsg] = useState("עדיין כאן? נשמח לעזור! 😊");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [siteUrl, setSiteUrl] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchBusinesses = async () => {
    const { data } = await supabase.from("businesses").select("*").order("created_at", { ascending: false });
    if (!data) { setBusinesses([]); setLoading(false); return; }

    if (isAdmin) {
      // Fetch owner emails from profiles
      const ownerIds = [...new Set(data.map(b => b.owner_id))];
      const { data: profiles } = await supabase.from("profiles").select("user_id, email").in("user_id", ownerIds);
      const emailMap = new Map(profiles?.map(p => [p.user_id, p.email]) || []);
      setBusinesses(data.map(b => ({ ...b, owner_email: emailMap.get(b.owner_id) || undefined })));
    } else {
      setBusinesses(data);
    }
    setLoading(false);
  };

  useEffect(() => { fetchBusinesses(); }, []);

  // For non-admin owners with exactly one business, auto-redirect to editor
  useEffect(() => {
    if (!loading && !isAdmin && businesses.length === 1) {
      navigate(`/dashboard/businesses/${businesses[0].id}/edit`, { replace: true });
    }
  }, [loading, isAdmin, businesses, navigate]);

  const resetForm = () => {
    setName(""); setWhatsapp(""); setBusinessType("general");
    setPrimaryColor("#7c3aed"); setSecondaryColor("#ec4899");
    setBgColor("#0f0f11"); setTextColor("#f2f2f2");
    setWelcomeMsg("שלום! 👋 איך אפשר לעזור?");
    setExitMsg("חכה! יש לנו הצעה מיוחדת בשבילך 🎁");
    setIdleMsg("עדיין כאן? נשמח לעזור! 😊");
    setLogoFile(null); setLogoPreview(null); setEditingBiz(null);
    setSiteUrl("");
  };

  const extractColorsFromSite = async () => {
    if (!siteUrl.trim()) return;
    setExtracting(true);
    try {
      let url = siteUrl.trim();
      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        url = `https://${url}`;
      }
      const { data, error } = await supabase.functions.invoke("extract-site-colors", {
        body: { url },
      });
      if (error || data?.error) {
        toast({ title: "לא הצלחנו לטעון עיצוב מהאתר", description: data?.error || error?.message, variant: "destructive" });
        return;
      }
      // Apply colors
      if (data.primary_color) setPrimaryColor(data.primary_color);
      if (data.secondary_color) setSecondaryColor(data.secondary_color);
      if (data.background_color) setBgColor(data.background_color);
      if (data.text_color) setTextColor(data.text_color);
      // Apply branding & content
      if (data.business_name && !name) setName(data.business_name);
      if (data.welcome_message) setWelcomeMsg(data.welcome_message);
      if (data.exit_intent_message) setExitMsg(data.exit_intent_message);
      if (data.idle_reminder_message) setIdleMsg(data.idle_reminder_message);
      if (data.logo_url) setLogoPreview(data.logo_url);

      const description = data.design_style ? `סגנון: ${data.design_style}` : "הצבעים הותאמו לפי עיצוב האתר שלך";
      toast({ title: "העיצוב נטען בהצלחה מהאתר! 🎨", description });
    } catch (err) {
      toast({ title: "שגיאה בטעינת האתר", variant: "destructive" });
    } finally {
      setExtracting(false);
    }
  };

  const openEdit = (biz: Business) => {
    setEditingBiz(biz);
    setName(biz.name); setWhatsapp(biz.whatsapp_number);
    setBusinessType(biz.business_type); setPrimaryColor(biz.primary_color);
    setSecondaryColor(biz.secondary_color); setBgColor(biz.background_color);
    setTextColor(biz.text_color); setWelcomeMsg(biz.welcome_message);
    setExitMsg(biz.exit_intent_message);
    setIdleMsg(biz.idle_reminder_message);
    setLogoPreview(biz.logo_url); setLogoFile(null);
    setDialogOpen(true);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    let logoUrl = editingBiz?.logo_url || null;

    if (logoFile) {
      const ext = logoFile.name.split(".").pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("logos").upload(path, logoFile);
      if (uploadError) {
        toast({ title: "שגיאה בהעלאת הלוגו", variant: "destructive" });
        return;
      }
      const { data: { publicUrl } } = supabase.storage.from("logos").getPublicUrl(path);
      logoUrl = publicUrl;
    } else if (logoPreview && logoPreview.startsWith("http")) {
      // Use logo URL extracted from the site
      logoUrl = logoPreview;
    }

    const payload = {
      name, whatsapp_number: whatsapp, business_type: businessType,
      primary_color: primaryColor, secondary_color: secondaryColor,
      background_color: bgColor, text_color: textColor,
      welcome_message: welcomeMsg, exit_intent_message: exitMsg,
      idle_reminder_message: idleMsg,
      logo_url: logoUrl, owner_id: user.id,
    };

    if (editingBiz) {
      const { error } = await supabase.from("businesses").update(payload).eq("id", editingBiz.id);
      if (error) { toast({ title: "שגיאה בעדכון", variant: "destructive" }); return; }
      toast({ title: "העסק עודכן בהצלחה! ✅" });
    } else {
      const { error } = await supabase.from("businesses").insert(payload);
      if (error) { toast({ title: "שגיאה ביצירת העסק", variant: "destructive" }); return; }
      toast({ title: "העסק נוצר בהצלחה! 🎉" });
    }

    setDialogOpen(false);
    resetForm();
    fetchBusinesses();
  };

  const toggleActive = async (biz: Business) => {
    await supabase.from("businesses").update({ is_active: !biz.is_active }).eq("id", biz.id);
    fetchBusinesses();
  };

  const deleteBiz = async (id: string) => {
    await supabase.from("businesses").delete().eq("id", id);
    setDeleteConfirmId(null);
    fetchBusinesses();
    toast({ title: "העסק נמחק" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{isAdmin ? "ניהול עסקים" : "העסק שלי"}</h1>
          <p className="text-muted-foreground text-sm">
            {isAdmin ? "נהל את כל העסקים במערכת" : "צפה ונהל את העסק שהוקצה לך"}
          </p>
        </div>
        {isAdmin && (
          <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gradient-cta text-primary-foreground">
                <Plus className="w-4 h-4 ml-2" /> הוסף עסק
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto" dir="rtl">
              <DialogHeader>
                <DialogTitle>{editingBiz ? "עריכת עסק" : "הוספת עסק חדש"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">ייבוא עיצוב מאתר</label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={siteUrl}
                      onChange={(e) => setSiteUrl(e.target.value)}
                      placeholder="הכניסי כתובת אתר, למשל: www.example.co.il"
                      dir="ltr"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={extractColorsFromSite}
                      disabled={extracting || !siteUrl.trim()}
                      className="shrink-0"
                    >
                      {extracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                      <span className="mr-1">{extracting ? "טוען..." : "טען עיצוב"}</span>
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">נטען את עיצוב האתר, לוגו, צבעים והודעות אוטומטית</p>
                </div>
                {extracting && (
                  <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30 animate-pulse">
                    <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                    </div>
                    <span className="text-sm text-muted-foreground">טוען לוגו ועיצוב מהאתר...</span>
                  </div>
                )}
                {!extracting && logoPreview && (
                  <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30">
                    <img src={logoPreview} alt="Logo" className="w-14 h-14 rounded-lg object-cover border border-border" />
                    <span className="text-sm text-muted-foreground">לוגו נטען מהאתר</span>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium mb-1 block">שם העסק</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="שם העסק" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">מספר WhatsApp</label>
                  <Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} required placeholder="972501234567" dir="ltr" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">תבנית</label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {categories.map((t) => (
                      <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>
                    ))}
                  </select>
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
                <Button type="submit" className="w-full gradient-cta text-primary-foreground h-11">
                  {editingBiz ? "עדכן עסק" : "צור עסק"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : businesses.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <Store className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-lg mb-2">
            {isAdmin ? "עדיין אין עסקים" : "לא שויך אליך עסק עדיין"}
          </p>
          <p className="text-muted-foreground text-sm">
            {isAdmin ? 'לחץ על "הוסף עסק" כדי להתחיל' : "פנה למנהל המערכת לשיוך עסק"}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {businesses.map((biz) => (
            <div key={biz.id} className="bg-card rounded-xl border border-border p-5 flex items-center gap-4 cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => navigate(`/dashboard/businesses/${biz.id}/edit`)}>
              {biz.logo_url ? (
                <img src={biz.logo_url} alt={biz.name} className="w-12 h-12 rounded-lg object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl" style={{ background: biz.primary_color }}>
                  {categories.find(t => t.value === biz.business_type)?.emoji || "💼"}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-bold text-foreground truncate flex items-center gap-2">
                  {biz.name}
                  {isAdmin && biz.owner_email && (
                    <span className="text-xs font-normal text-muted-foreground">({biz.owner_email})</span>
                  )}
                </div>
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${biz.is_active ? "bg-green-500" : "bg-muted-foreground"}`} />
                  {biz.is_active ? "פעיל" : "מושבת"}
                  <span>•</span>
                  <span>{categories.find(t => t.value === biz.business_type)?.label || biz.business_type}</span>
                </div>
              </div>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                {isAdmin && (
                  <>
                    <Button variant="ghost" size="icon" onClick={() => toggleActive(biz)} title={biz.is_active ? "השבת" : "הפעל"}>
                      {biz.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(biz)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </>
                )}
                <Button variant="ghost" size="icon" onClick={() => setDeleteConfirmId(biz.id)} className="text-destructive hover:text-destructive" title="מחק עסק">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog open={!!deleteConfirmId} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>מחיקת עסק</AlertDialogTitle>
            <AlertDialogDescription>
              האם אתה בטוח שברצונך למחוק את העסק? פעולה זו אינה ניתנת לביטול וכל הנתונים ימחקו לצמיתות.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogCancel>ביטול</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteConfirmId && deleteBiz(deleteConfirmId)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              מחק עסק
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Businesses;
