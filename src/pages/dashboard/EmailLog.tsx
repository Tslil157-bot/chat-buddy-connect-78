import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Mail, CheckCircle2, XCircle, Clock, Ban } from "lucide-react";

interface LogRow {
  id: string;
  message_id: string | null;
  template_name: string;
  recipient_email: string;
  status: string;
  error_message: string | null;
  created_at: string;
}

const templateLabels: Record<string, string> = {
  "welcome-onboarding": "ברוכים הבאים",
  "trial-reminder": "תזכורת סיום ניסיון",
  "trial-expired": "ניסיון הסתיים",
  "new-lead-notification": "ליד חדש",
  "auth_emails": "מייל הרשמה / איפוס סיסמה",
};

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: any }> = {
  sent: { label: "נשלח", variant: "default", icon: CheckCircle2 },
  pending: { label: "בהמתנה", variant: "secondary", icon: Clock },
  failed: { label: "נכשל", variant: "destructive", icon: XCircle },
  dlq: { label: "נכשל סופית", variant: "destructive", icon: XCircle },
  bounced: { label: "חזר", variant: "destructive", icon: XCircle },
  complained: { label: "תלונה", variant: "destructive", icon: Ban },
  suppressed: { label: "חסום", variant: "outline", icon: Ban },
};

const EmailLog = () => {
  const { user, loading, isAdmin } = useAuth();
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState("");
  const [templateFilter, setTemplateFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (!user || !isAdmin) return;
    (async () => {
      setFetching(true);
      const { data, error } = await supabase.functions.invoke("admin-email-log");
      if (!error && data?.logs) setLogs(data.logs);
      setFetching(false);
    })();
  }, [user, isAdmin]);

  const templates = useMemo(() => Array.from(new Set(logs.map((l) => l.template_name))), [logs]);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (templateFilter !== "all" && l.template_name !== templateFilter) return false;
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (search && !l.recipient_email.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [logs, templateFilter, statusFilter, search]);

  const stats = useMemo(() => {
    return {
      total: filtered.length,
      sent: filtered.filter((l) => l.status === "sent").length,
      failed: filtered.filter((l) => ["failed", "dlq", "bounced"].includes(l.status)).length,
      suppressed: filtered.filter((l) => l.status === "suppressed").length,
    };
  }, [filtered]);

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return (
    <div className="space-y-6 p-2 md:p-6" dir="rtl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2"><Mail className="w-7 h-7" /> יומן מיילים</h1>
        <p className="text-muted-foreground mt-1">איזה מייל נשלח לאיזה לקוח, מתי ומה הסטטוס</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4"><div className="text-xs text-muted-foreground">סה"כ</div><div className="text-2xl font-bold">{stats.total}</div></Card>
        <Card className="p-4"><div className="text-xs text-muted-foreground">נשלחו</div><div className="text-2xl font-bold text-green-600">{stats.sent}</div></Card>
        <Card className="p-4"><div className="text-xs text-muted-foreground">נכשלו</div><div className="text-2xl font-bold text-destructive">{stats.failed}</div></Card>
        <Card className="p-4"><div className="text-xs text-muted-foreground">חסומים</div><div className="text-2xl font-bold text-muted-foreground">{stats.suppressed}</div></Card>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <Input placeholder="חיפוש לפי אימייל..." value={search} onChange={(e) => setSearch(e.target.value)} className="md:max-w-xs" />
        <Select value={templateFilter} onValueChange={setTemplateFilter}>
          <SelectTrigger className="md:max-w-xs"><SelectValue placeholder="סוג מייל" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל סוגי המיילים</SelectItem>
            {templates.map((t) => <SelectItem key={t} value={t}>{templateLabels[t] || t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="md:max-w-xs"><SelectValue placeholder="סטטוס" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">כל הסטטוסים</SelectItem>
            <SelectItem value="sent">נשלח</SelectItem>
            <SelectItem value="pending">בהמתנה</SelectItem>
            <SelectItem value="failed">נכשל</SelectItem>
            <SelectItem value="dlq">נכשל סופית</SelectItem>
            <SelectItem value="suppressed">חסום</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="overflow-hidden">
        {fetching ? (
          <div className="flex items-center justify-center h-32"><Loader2 className="w-6 h-6 animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center text-muted-foreground py-12">לא נמצאו מיילים</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-right">
                  <th className="p-3 font-medium">תאריך</th>
                  <th className="p-3 font-medium">סוג מייל</th>
                  <th className="p-3 font-medium">נמען</th>
                  <th className="p-3 font-medium">סטטוס</th>
                  <th className="p-3 font-medium">שגיאה</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const cfg = statusConfig[row.status] || { label: row.status, variant: "outline" as const, icon: Mail };
                  const Icon = cfg.icon;
                  return (
                    <tr key={row.id} className="border-t hover:bg-muted/30">
                      <td className="p-3 whitespace-nowrap text-muted-foreground">{new Date(row.created_at).toLocaleString("he-IL")}</td>
                      <td className="p-3">{templateLabels[row.template_name] || row.template_name}</td>
                      <td className="p-3 font-mono text-xs">{row.recipient_email}</td>
                      <td className="p-3"><Badge variant={cfg.variant} className="gap-1"><Icon className="w-3 h-3" />{cfg.label}</Badge></td>
                      <td className="p-3 text-xs text-destructive max-w-xs truncate" title={row.error_message || ""}>{row.error_message || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default EmailLog;
