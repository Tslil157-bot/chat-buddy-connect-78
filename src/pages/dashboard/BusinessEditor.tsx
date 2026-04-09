import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, MessageSquare, Tag, Eye, Settings, Pencil, Link2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategories } from "@/hooks/useCategories";
import ChatStepsEditor from "@/components/dashboard/ChatStepsEditor";
import PromotionsEditor from "@/components/dashboard/PromotionsEditor";
import ChatPreview from "@/components/dashboard/ChatPreview";
import BusinessSettingsTab from "@/components/dashboard/BusinessSettingsTab";
import CrmIntegrationTab from "@/components/dashboard/CrmIntegrationTab";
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
  const [chatSteps, setChatSteps] = useState<ChatStep[]>([]);
  const [activeTab, setActiveTab] = useState("settings");
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [liveColors, setLiveColors] = useState<{ primary_color: string; secondary_color: string; background_color: string; text_color: string } | null>(null);
  const [categoryLabel, setCategoryLabel] = useState<string>("");
  const [categoryEmoji, setCategoryEmoji] = useState<string>("");
  const [editingCategory, setEditingCategory] = useState(false);
  const [plan, setPlan] = useState<string>("basic");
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

      // Fetch subscription plan
      const { data: subData } = await supabase
        .from("subscriptions")
        .select("plan")
        .eq("business_id", id)
        .single();
      if (subData?.plan) setPlan(subData.plan);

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
                      // Load default chat flow for this category
                      const flow = chatFlows[value as BusinessType] || chatFlows["general"];
                      const newSteps = flow.steps.map(s => ({
                        id: s.id,
                        messages: s.messages,
                        options: s.options.map(o => ({ label: o.label, nextStepId: o.nextStepId, value: o.value })),
                        collectField: s.collectField,
                      }));
                      const updates: Partial<Business> = {
                        business_type: value,
                        chat_steps: newSteps as unknown as Business["chat_steps"],
                        welcome_message: flow.greeting,
                        exit_intent_message: flow.exitIntentMessage,
                        idle_reminder_message: flow.idleReminderMessage,
                      };
                      await supabase.from("businesses").update(updates).eq("id", business.id);
                      setBusiness(prev => prev ? { ...prev, ...updates } : prev);
                      setChatSteps(newSteps as ChatStep[]);
                      setCategoryLabel(cat?.label || value);
                      setCategoryEmoji(cat?.emoji || "💼");
                      setEditingCategory(false);
                      toast({ title: "הקטגוריה עודכנה והצ'אט נטען מחדש! ✅" });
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
        {activeTab !== "settings" && activeTab !== "preview" && (
          <Button onClick={handleSave} disabled={saving} className="gap-2">
            {saving ? "שומר..." : "💾 שמור שינויים"}
          </Button>
        )}
      </div>

      <Tabs defaultValue="settings" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="w-full grid grid-cols-5">
          <TabsTrigger value="settings" className="gap-1.5">
            <Settings className="w-4 h-4" /> הגדרות
          </TabsTrigger>
          <TabsTrigger value="steps" className="gap-1.5">
            <MessageSquare className="w-4 h-4" /> שלבי שיחה
          </TabsTrigger>
          <TabsTrigger value="promotions" className="gap-1.5 relative">
            <Tag className="w-4 h-4" /> מבצעים
            {promotions.length === 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full animate-pulse" />
            )}
          </TabsTrigger>
          <TabsTrigger value="crm" className="gap-1.5">
            <Link2 className="w-4 h-4" /> CRM
          </TabsTrigger>
          <TabsTrigger value="preview" className="gap-1.5">
            <Eye className="w-4 h-4" /> תצוגה מקדימה
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="mt-4">
          <BusinessSettingsTab
            business={business}
            plan={plan}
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

        <TabsContent value="crm" className="mt-4">
          <CrmIntegrationTab
            businessId={business.id}
            initialWebhookUrl={(business as any).crm_webhook_url || ""}
            initialSheetsUrl={(business as any).crm_google_sheets_url || ""}
            onUpdate={(updated) => setBusiness((prev) => prev ? { ...prev, ...updated } : prev)}
          />
        </TabsContent>

        <TabsContent value="preview" className="mt-4">
          {previewBusiness && <ChatPreview business={previewBusiness} />}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BusinessEditor;
