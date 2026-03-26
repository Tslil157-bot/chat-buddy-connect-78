import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Save, MessageSquare, Tag, Eye, Settings, Pencil } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategories } from "@/hooks/useCategories";
import ChatStepsEditor from "@/components/dashboard/ChatStepsEditor";
import PromotionsEditor from "@/components/dashboard/PromotionsEditor";
import ChatPreview from "@/components/dashboard/ChatPreview";
import BusinessSettingsTab from "@/components/dashboard/BusinessSettingsTab";
import type { Database } from "@/integrations/supabase/types";
import type { Promotion } from "@/components/dashboard/PromotionsEditor";
import { chatFlows, type BusinessType } from "@/data/chatFlows";

type Business = Database["public"]["Tables"]["businesses"]["Row"];

interface ChatStep {
  id: string;
  messages: string[];
  options: { label: string; nextStepId: string; value?: string }[];
  collectField?: string;
}

const BusinessEditor = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [chatSteps, setChatSteps] = useState<ChatStep[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [liveColors, setLiveColors] = useState<{ primary_color: string; secondary_color: string; background_color: string; text_color: string } | null>(null);
  const [categoryLabel, setCategoryLabel] = useState<string>("");
  const [categoryEmoji, setCategoryEmoji] = useState<string>("");
  const [editingCategory, setEditingCategory] = useState(false);
  const { categories } = useCategories();

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      const { data, error } = await supabase.from("businesses").select("*").eq("id", id).single();
      if (error || !data) {
        toast({ title: "העסק לא נמצא", variant: "destructive" });
        navigate("/dashboard/businesses");
        return;
      }
      setBusiness(data);
      const existingSteps = (data.chat_steps as unknown as ChatStep[]) || [];
      setChatSteps(existingSteps);
      setPromotions((data.promotions as unknown as Promotion[]) || []);

      // Fetch category label
      if (data.business_type && data.business_type !== "general") {
        const { data: catData } = await supabase
          .from("business_categories")
          .select("label, emoji")
          .eq("value", data.business_type)
          .single();
        if (catData) {
          setCategoryLabel(catData.label);
          setCategoryEmoji(catData.emoji);
        } else {
          setCategoryLabel(data.business_type);
        }
      }

      setLoading(false);
    };
    fetchData();
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    const { error } = await supabase
      .from("businesses")
      .update({
        chat_steps: chatSteps as unknown as Database["public"]["Tables"]["businesses"]["Update"]["chat_steps"],
        promotions: promotions as unknown as Database["public"]["Tables"]["businesses"]["Update"]["promotions"],
      })
      .eq("id", id);

    setSaving(false);
    if (error) {
      toast({ title: "שגיאה בשמירה", variant: "destructive" });
      return;
    }
    toast({ title: "השינויים נשמרו בהצלחה! ✅" });
    // Update local business for preview
    setBusiness((prev) => prev ? { ...prev, chat_steps: chatSteps as unknown as Business["chat_steps"], promotions: promotions as unknown as Business["promotions"] } : prev);
  };

  const handleLiveColorChange = useCallback((colors: { primary_color: string; secondary_color: string; background_color: string; text_color: string }) => {
    setLiveColors(colors);
  }, []);

  // Build a preview business object with live edits including live colors
  const previewBusiness = useMemo(() => {
    if (!business) return null;
    return {
      ...business,
      ...(liveColors || {}),
      chat_steps: chatSteps as unknown as Business["chat_steps"],
      promotions: promotions as unknown as Business["promotions"],
    };
  }, [business, chatSteps, promotions, liveColors]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const loadDefaults = async () => {
    if (!business) return;

    // Get the website from subscription
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("customer_website")
      .eq("business_id", business.id)
      .single();

    const website = sub?.customer_website;
    if (!website) {
      toast({ title: "לא נמצא אתר משויך לעסק", description: "הוסף כתובת אתר כדי לייצר תבנית ברירת מחדל", variant: "destructive" });
      return;
    }

    setRegenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("detect-business-category", {
        body: { url: website, user_id: business.owner_id },
      });

      if (error) throw error;

      // Refetch the business to get updated chat_steps
      const { data: refreshed } = await supabase.from("businesses").select("*").eq("id", business.id).single();
      if (refreshed) {
        setBusiness(refreshed);
        setChatSteps((refreshed.chat_steps as unknown as ChatStep[]) || []);
        if (refreshed.business_type && refreshed.business_type !== "general") {
          const { data: catData } = await supabase
            .from("business_categories")
            .select("label, emoji")
            .eq("value", refreshed.business_type)
            .single();
          if (catData) {
            setCategoryLabel(catData.label);
            setCategoryEmoji(catData.emoji);
          }
        }
      }

      toast({ title: "תבנית ברירת מחדל נטענה מחדש! ✅", description: data?.chat_steps_generated ? "שלבי שיחה חדשים נוצרו" : undefined });
    } catch (err: any) {
      toast({ title: "שגיאה בטעינת ברירת מחדל", description: err.message, variant: "destructive" });
    } finally {
      setRegenerating(false);
    }
  };

  if (!business) return null;

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard/businesses")}>
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-foreground">{business.name}</h1>
              {editingCategory ? (
                <div className="flex items-center gap-2">
                  <Select
                    value={business.business_type}
                    onValueChange={async (value) => {
                      const cat = categories.find(c => c.value === value);
                      await supabase.from("businesses").update({ business_type: value }).eq("id", business.id);
                      setBusiness(prev => prev ? { ...prev, business_type: value } : prev);
                      setCategoryLabel(cat?.label || value);
                      setCategoryEmoji(cat?.emoji || "💼");
                      setEditingCategory(false);
                      toast({ title: "הקטגוריה עודכנה! ✅" });
                    }}
                  >
                    <SelectTrigger className="h-8 w-[180px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.emoji} {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setEditingCategory(false)}>ביטול</Button>
                </div>
              ) : categoryLabel ? (
                <button
                  onClick={() => setEditingCategory(true)}
                  className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors cursor-pointer"
                >
                  {categoryEmoji} {categoryLabel}
                  <Pencil className="w-3 h-3 mr-1 opacity-60" />
                </button>
              ) : (
                <button
                  onClick={() => setEditingCategory(true)}
                  className="flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-muted text-muted-foreground border border-border hover:bg-accent transition-colors cursor-pointer"
                >
                  + בחר קטגוריה
                </button>
              )}
            </div>
            <p className="text-sm text-muted-foreground">ניהול תוכן הצ'אט</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={loadDefaults} variant="outline" size="sm" disabled={regenerating}>
            {regenerating ? (
              <>
                <Loader2 className="w-4 h-4 ml-1 animate-spin" />
                מייצר מחדש...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 ml-1" />
                טען ברירת מחדל
              </>
            )}
          </Button>
          <Button onClick={handleSave} disabled={saving} className="gradient-cta text-primary-foreground">
            <Save className="w-4 h-4 ml-2" />
            {saving ? "שומר..." : "שמור שינויים"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="settings" className="w-full">
        <TabsList className="w-full grid grid-cols-4">
          <TabsTrigger value="settings" className="gap-1.5">
            <Settings className="w-4 h-4" /> הגדרות
          </TabsTrigger>
          <TabsTrigger value="steps" className="gap-1.5">
            <MessageSquare className="w-4 h-4" /> שלבי שיחה
          </TabsTrigger>
          <TabsTrigger value="promotions" className="gap-1.5">
            <Tag className="w-4 h-4" /> מבצעים
          </TabsTrigger>
          <TabsTrigger value="preview" className="gap-1.5">
            <Eye className="w-4 h-4" /> תצוגה מקדימה
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="mt-4">
          <BusinessSettingsTab
            business={business}
            onUpdate={(updated) => setBusiness((prev) => prev ? { ...prev, ...updated } : prev)}
            onLiveColorChange={handleLiveColorChange}
          />
        </TabsContent>

        <TabsContent value="steps" className="mt-4">
          <ChatStepsEditor steps={chatSteps} onChange={setChatSteps} />
        </TabsContent>

        <TabsContent value="promotions" className="mt-4">
          <PromotionsEditor promotions={promotions} onChange={setPromotions} />
        </TabsContent>

        <TabsContent value="preview" className="mt-4">
          {previewBusiness && <ChatPreview business={previewBusiness} />}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BusinessEditor;
