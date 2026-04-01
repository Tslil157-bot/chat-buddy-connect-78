import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Webhook, FileSpreadsheet, Save, Loader2, CheckCircle2, ExternalLink } from "lucide-react";

interface CrmIntegrationTabProps {
  businessId: string;
  initialWebhookUrl: string;
  initialSheetsUrl: string;
  onUpdate: (updated: { crm_webhook_url?: string; crm_google_sheets_url?: string }) => void;
}

const CrmIntegrationTab = ({ businessId, initialWebhookUrl, initialSheetsUrl, onUpdate }: CrmIntegrationTabProps) => {
  const { toast } = useToast();
  const [webhookUrl, setWebhookUrl] = useState(initialWebhookUrl);
  const [sheetsUrl, setSheetsUrl] = useState(initialSheetsUrl);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const updates = {
      crm_webhook_url: webhookUrl.trim(),
      crm_google_sheets_url: sheetsUrl.trim(),
    };
    const { error } = await supabase
      .from("businesses")
      .update(updates as any)
      .eq("id", businessId);

    setSaving(false);
    if (error) {
      toast({ title: "שגיאה בשמירה", variant: "destructive" });
      return;
    }
    toast({ title: "הגדרות CRM נשמרו בהצלחה! ✅" });
    onUpdate(updates);
  };

  return (
    <div className="space-y-6 max-w-xl" dir="rtl">
      <div>
        <h2 className="text-lg font-bold text-foreground mb-1">התממשקות CRM</h2>
        <p className="text-sm text-muted-foreground">
          חבר את הלידים שלך ל-CRM חיצוני, Zapier, Make או Google Sheets — כל ליד חדש יישלח אוטומטית.
        </p>
      </div>

      {/* Webhook */}
      <div className="bg-muted/50 rounded-xl border border-border p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Webhook className="w-5 h-5 text-primary" />
          <label className="text-sm font-bold">Webhook URL</label>
        </div>
        <p className="text-xs text-muted-foreground">
          הזן כתובת Webhook (למשל מ-Zapier, Make, n8n או כל CRM) — כל ליד חדש יישלח אליו כ-JSON בפורמט POST.
        </p>
        <Input
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value)}
          placeholder="https://hooks.zapier.com/hooks/catch/..."
          dir="ltr"
          className="font-mono text-xs"
        />
        {webhookUrl.trim() && (
          <div className="flex items-center gap-1.5 text-xs text-green-600">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Webhook מוגדר — לידים יישלחו אוטומטית</span>
          </div>
        )}
        <div className="text-xs text-muted-foreground bg-background rounded-lg border border-border p-3 space-y-1">
          <p className="font-semibold">פורמט הנתונים שיישלח:</p>
          <pre className="text-[11px] leading-relaxed whitespace-pre-wrap font-mono">
{`{
  "business_name": "שם העסק",
  "lead_name": "שם הליד",
  "lead_phone": "טלפון",
  "lead_email": "מייל",
  "trigger_type": "chat / exit_intent",
  "source_url": "עמוד המקור",
  "collected_data": { ... },
  "created_at": "2025-01-01T12:00:00Z"
}`}
          </pre>
        </div>
      </div>

      {/* Google Sheets */}
      <div className="bg-muted/50 rounded-xl border border-border p-4 space-y-3">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-green-600" />
          <label className="text-sm font-bold">Google Sheets Webhook</label>
        </div>
        <p className="text-xs text-muted-foreground">
          הזן כתובת Webhook של Google Apps Script המחובר לגיליון — כל ליד חדש יתווסף כשורה חדשה.
        </p>
        <Input
          value={sheetsUrl}
          onChange={(e) => setSheetsUrl(e.target.value)}
          placeholder="https://script.google.com/macros/s/.../exec"
          dir="ltr"
          className="font-mono text-xs"
        />
        {sheetsUrl.trim() && (
          <div className="flex items-center gap-1.5 text-xs text-green-600">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Google Sheets מוגדר — לידים יתווספו אוטומטית</span>
          </div>
        )}
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer font-semibold hover:text-foreground transition-colors flex items-center gap-1">
            <ExternalLink className="w-3 h-3" />
            איך מגדירים Google Sheets?
          </summary>
          <ol className="mt-2 space-y-1 list-decimal list-inside pr-2">
            <li>פתח את הגיליון ב-Google Sheets</li>
            <li>לחץ על <strong>תוספים → Apps Script</strong></li>
            <li>הדבק את הקוד הבא והחלף את שם הגיליון:</li>
          </ol>
          <pre className="mt-2 bg-background rounded-lg border border-border p-2 text-[10px] leading-relaxed whitespace-pre-wrap font-mono">
{`function doPost(e) {
  var sheet = SpreadsheetApp
    .getActiveSpreadsheet()
    .getSheetByName("Sheet1");
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.business_name,
    data.lead_name,
    data.lead_phone,
    data.lead_email,
    data.trigger_type,
    data.source_url,
    JSON.stringify(data.collected_data)
  ]);
  return ContentService
    .createTextOutput("OK");
}`}
          </pre>
          <ol className="mt-2 space-y-1 list-decimal list-inside pr-2" start={4}>
            <li>לחץ <strong>פריסה → פריסה חדשה → אפליקציית אינטרנט</strong></li>
            <li>הגדר גישה ל-<strong>כולם</strong> והעתק את כתובת ה-URL</li>
          </ol>
        </details>
      </div>

      <Button onClick={handleSave} disabled={saving} className="gap-2 w-full">
        {saving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            שומר...
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            שמור הגדרות CRM
          </>
        )}
      </Button>
    </div>
  );
};

export default CrmIntegrationTab;
