import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Save, MessageSquare, Tag, Eye, Settings } from "lucide-react";
import ChatStepsEditor from "@/components/dashboard/ChatStepsEditor";
import PromotionsEditor from "@/components/dashboard/PromotionsEditor";
import ChatPreview from "@/components/dashboard/ChatPreview";
import BusinessSettingsTab from "@/components/dashboard/BusinessSettingsTab";
import type { Database } from "@/integrations/supabase/types";
import type { Promotion } from "@/components/dashboard/PromotionsEditor";
import { chatFlows, type BusinessType } from "@/data/chatFlows";
import { RotateCcw } from "lucide-react";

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
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [liveColors, setLiveColors] = useState<{ primary_color: string; secondary_color: string; background_color: string; text_color: string } | null>(null);

  useEffect(() => {
    const fetch = async () => {
      if (!id) return;
      const { data, error } = await supabase.from("businesses").select("*").eq("id", id).single();
      if (error || !data) {
        toast({ title: "העסק לא נמצא", variant: "destructive" });
        navigate("/dashboard/businesses");
        return;
      }
      setBusiness(data);
      const existingSteps = (data.chat_steps as unknown as ChatStep[]) || [];
      // Auto-populate with defaults from chatFlows if empty
      if (existingSteps.length === 0 && data.business_type) {
        const flow = chatFlows[data.business_type as BusinessType];
        if (flow) {
          const defaultSteps: ChatStep[] = flow.steps.map(s => ({
            id: s.id,
            messages: [...s.messages],
            options: s.options.map(o => ({ label: o.label, nextStepId: o.nextStepId, value: o.value })),
            collectField: s.collectField,
          }));
          setChatSteps(defaultSteps);
        } else {
          setChatSteps(existingSteps);
        }
      } else {
        setChatSteps(existingSteps);
      }
      setPromotions((data.promotions as unknown as Promotion[]) || []);
      setLoading(false);
    };
    fetch();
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

  const loadDefaults = () => {
    if (!business) return;
    const flow = chatFlows[business.business_type as BusinessType];
    if (!flow) {
      toast({ title: "אין תבנית ברירת מחדל לסוג עסק זה", variant: "destructive" });
      return;
    }
    const defaultSteps: ChatStep[] = flow.steps.map(s => ({
      id: s.id,
      messages: [...s.messages],
      options: s.options.map(o => ({ label: o.label, nextStepId: o.nextStepId, value: o.value })),
      collectField: s.collectField,
    }));
    setChatSteps(defaultSteps);
    toast({ title: "תבנית ברירת מחדל נטענה ✅" });
  };

  if (!business) return null;

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard/businesses")}>
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">{business.name}</h1>
            <p className="text-sm text-muted-foreground">ניהול תוכן הצ'אט</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={loadDefaults} variant="outline" size="sm">
            <RotateCcw className="w-4 h-4 ml-1" />
            טען ברירת מחדל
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
