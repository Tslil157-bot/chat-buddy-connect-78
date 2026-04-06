import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, Globe, User, Loader2, CheckCircle, XCircle, CreditCard, Clock, AlertTriangle, Filter, Building2, BarChart3 } from "lucide-react";
import { toast } from "sonner";

interface BusinessRow {
  id: string;
  name: string;
  is_active: boolean;
  owner_id: string;
}

interface Subscription {
  id: string;
  user_id: string;
  business_id: string | null;
  plan: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_website: string | null;
  trial_start_date: string;
  trial_end_date: string;
  activated_at: string | null;
  created_at: string;
}

interface MergedRow {
  sub: Subscription;
  business: BusinessRow | null;
  totalLeads: number;
  monthlyLeads: number;
}

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof Clock }> = {
  trial: { label: "תקופת ניסיון", variant: "default", icon: Clock },
  active: { label: "שולם - פעיל", variant: "secondary", icon: CheckCircle },
  expired: { label: "פג תוקף", variant: "destructive", icon: XCircle },
  cancelled: { label: "בוטל", variant: "outline", icon: XCircle },
};

const planLabels: Record<string, string> = { basic: "בסיסי", pro: "מתקדם", premium: "פרימיום" };
const planPrices: Record<string, string> = { basic: "₪500", pro: "₪700", premium: "₪1,000" };
const planLimits: Record<string, number> = { basic: 50, pro: 200, premium: -1 };

const Subscriptions = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const [rows, setRows] = useState<MergedRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchData = async () => {
    // Fetch subs, businesses, and leads in parallel
    const [subsRes, bizRes, leadsRes] = await Promise.all([
      supabase.from("subscriptions").select("*").order("created_at", { ascending: false }),
      supabase.from("businesses").select("id, name, is_active, owner_id"),
      supabase.from("leads").select("id, business_id, created_at"),
    ]);

    const subs = (subsRes.data || []) as Subscription[];
    const businesses = (bizRes.data || []) as BusinessRow[];
    const leads = leadsRes.data || [];

    const bizMap = Object.fromEntries(businesses.map(b => [b.id, b]));

    // Count leads per business
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const totalByBiz: Record<string, number> = {};
    const monthlyByBiz: Record<string, number> = {};
    leads.forEach((l: any) => {
      totalByBiz[l.business_id] = (totalByBiz[l.business_id] || 0) + 1;
      if (new Date(l.created_at) >= monthStart) {
        monthlyByBiz[l.business_id] = (monthlyByBiz[l.business_id] || 0) + 1;
      }
    });

    const merged: MergedRow[] = subs.map(sub => ({
      sub,
      business: sub.business_id ? bizMap[sub.business_id] || null : null,
      totalLeads: sub.business_id ? (totalByBiz[sub.business_id] || 0) : 0,
      monthlyLeads: sub.business_id ? (monthlyByBiz[sub.business_id] || 0) : 0,
    }));

    setRows(merged);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const activateSubscription = async (sub: Subscription) => {
    setActionLoading(sub.id);
    try {
      await supabase.from("subscriptions").update({ status: "active", activated_at: new Date().toISOString() }).eq("id", sub.id);
      if (sub.business_id) {
        await supabase.from("businesses").update({ is_active: true }).eq("id", sub.business_id);
      }
      toast.success("המנוי הופעל והצ'אט חזר לפעולה ✅");
      await fetchData();
    } catch { toast.error("שגיאה בהפעלת המנוי"); }
    setActionLoading(null);
  };

  const deactivateSubscription = async (sub: Subscription) => {
    setActionLoading(sub.id);
    try {
      await supabase.from("subscriptions").update({ status: "expired" }).eq("id", sub.id);
      if (sub.business_id) {
        await supabase.from("businesses").update({ is_active: false }).eq("id", sub.business_id);
      }
      toast.success("המנוי הושבת והצ'אט הופסק ⛔");
      await fetchData();
    } catch { toast.error("שגיאה בהשבתת המנוי"); }
    setActionLoading(null);
  };

  if (authLoading) return null;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const filtered = rows.filter((r) => {
    const s = r.sub;
    const bizName = r.business?.name || "";
    const matchesSearch =
      s.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      s.customer_email.toLowerCase().includes(search.toLowerCase()) ||
      bizName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getDaysLeft = (endDate: string) => Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000);
  const getDaysElapsed = (startDate: string) => Math.floor((Date.now() - new Date(startDate).getTime()) / 86400000);
  const getTrialProgress = (startDate: string, endDate: string) => {
    const total = (new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000;
    return Math.min(100, Math.max(0, (getDaysElapsed(startDate) / total) * 100));
  };
  const formatDate = (d: string) => new Date(d).toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit", year: "numeric" });

  const trialCount = rows.filter(r => r.sub.status === "trial").length;
  const activeCount = rows.filter(r => r.sub.status === "active").length;
  const expiredNotPaid = rows.filter(r => r.sub.status === "expired" && !r.sub.activated_at).length;
  const conversionRate = rows.length > 0 ? Math.round((activeCount / rows.length) * 100) : 0;
  const totalLeadsAll = rows.reduce((s, r) => s + r.totalLeads, 0);

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-black text-foreground">ניהול מנויים לפי עסק</h1>
        <p className="text-muted-foreground text-sm mt-1">מעקב אחר חבילות, לידים וסטטוס תשלום לכל עסק</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "סה״כ עסקים", value: rows.length, color: "text-foreground", icon: Building2 },
          { label: "בניסיון", value: trialCount, color: "text-primary", icon: Clock },
          { label: "פעילים (שילמו)", value: activeCount, color: "text-emerald-500", icon: CreditCard },
          { label: "לא שילמו", value: expiredNotPaid, color: "text-destructive", icon: AlertTriangle },
          { label: "סה״כ לידים", value: totalLeadsAll, color: "text-amber-500", icon: BarChart3 },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-xl p-4 text-center">
            <stat.icon className={`w-5 h-5 mx-auto mb-1 ${stat.color}`} />
            <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="חפש לפי שם עסק, שם לקוח או אימייל..." className="pr-9 bg-secondary border-border" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px] bg-secondary border-border">
            <Filter className="w-4 h-4 ml-2" />
            <SelectValue placeholder="סנן לפי סטטוס" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">הכל</SelectItem>
            <SelectItem value="trial">תקופת ניסיון</SelectItem>
            <SelectItem value="active">שילם - פעיל</SelectItem>
            <SelectItem value="expired">פג תוקף</SelectItem>
            <SelectItem value="cancelled">בוטל</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">אין מנויים להצגה</div>
      ) : (
        <div className="rounded-xl border border-border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/50">
                <TableHead className="text-right"><span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> עסק</span></TableHead>
                <TableHead className="text-right"><span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> בעלים</span></TableHead>
                <TableHead className="text-right">חבילה</TableHead>
                <TableHead className="text-right">סטטוס</TableHead>
                <TableHead className="text-right">התקדמות ניסיון</TableHead>
                <TableHead className="text-right"><span className="flex items-center gap-1.5"><BarChart3 className="w-3.5 h-3.5" /> לידים</span></TableHead>
                <TableHead className="text-right">פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(({ sub, business, totalLeads, monthlyLeads }) => {
                const daysLeft = getDaysLeft(sub.trial_end_date);
                const daysElapsed = getDaysElapsed(sub.trial_start_date);
                const progress = getTrialProgress(sub.trial_start_date, sub.trial_end_date);
                const statusInfo = statusLabels[sub.status] || { label: sub.status, variant: "outline" as const, icon: Clock };
                const StatusIcon = statusInfo.icon;
                const limit = planLimits[sub.plan] ?? 50;
                const usagePercent = limit === -1 ? 0 : Math.min(100, Math.round((monthlyLeads / limit) * 100));

                return (
                  <TableRow key={sub.id} className={sub.status === "expired" && !sub.activated_at ? "bg-destructive/5" : ""}>
                    {/* Business */}
                    <TableCell>
                      <div className="font-medium text-foreground">{business?.name || "ללא עסק"}</div>
                      {business && (
                        <Badge variant={business.is_active ? "secondary" : "outline"} className="text-[10px] mt-0.5">
                          {business.is_active ? "צ׳אט פעיל" : "צ׳אט מושבת"}
                        </Badge>
                      )}
                    </TableCell>

                    {/* Owner */}
                    <TableCell>
                      <div className="text-sm text-foreground">{sub.customer_name}</div>
                      <div className="text-xs text-muted-foreground" dir="ltr">{sub.customer_email}</div>
                    </TableCell>

                    {/* Plan */}
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{planLabels[sub.plan] || sub.plan}</Badge>
                      <div className="text-xs text-muted-foreground mt-1">{planPrices[sub.plan] || ""}/חודש</div>
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <StatusIcon className="w-3.5 h-3.5" />
                        <Badge variant={statusInfo.variant} className="text-xs">{statusInfo.label}</Badge>
                      </div>
                    </TableCell>

                    {/* Trial progress */}
                    <TableCell>
                      {sub.status === "trial" ? (
                        <div className="space-y-1 min-w-[120px]">
                          <Progress value={progress} className={`h-2 ${progress > 80 ? "[&>div]:bg-destructive" : progress > 60 ? "[&>div]:bg-amber-500" : ""}`} />
                          <div className="flex justify-between text-[10px] text-muted-foreground">
                            <span>יום {daysElapsed}/30</span>
                            <span className={daysLeft <= 5 ? "text-destructive font-bold" : ""}>{daysLeft > 0 ? `נותרו ${daysLeft}` : "מסתיים היום!"}</span>
                          </div>
                        </div>
                      ) : sub.status === "expired" ? (
                        <div className="text-xs">
                          <span className="text-destructive font-semibold">הסתיים ב-{formatDate(sub.trial_end_date)}</span>
                          <div className="text-muted-foreground text-[10px] mt-0.5">לפני {Math.abs(daysLeft)} ימים</div>
                        </div>
                      ) : sub.activated_at ? (
                        <span className="text-xs text-emerald-500">הופעל ב-{formatDate(sub.activated_at)}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>

                    {/* Leads */}
                    <TableCell>
                      <div className="space-y-1 min-w-[100px]">
                        <div className="text-sm font-bold text-foreground">{totalLeads} <span className="text-xs font-normal text-muted-foreground">סה״כ</span></div>
                        <div className="text-xs text-muted-foreground">
                          {monthlyLeads} / {limit === -1 ? "∞" : limit} <span className="text-[10px]">החודש</span>
                        </div>
                        {limit !== -1 && (
                          <div className="w-full h-1.5 rounded-full bg-secondary overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${usagePercent >= 90 ? "bg-destructive" : usagePercent >= 70 ? "bg-amber-500" : "bg-primary"}`}
                              style={{ width: `${usagePercent}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                      {sub.status === "active" ? (
                        <Button size="sm" variant="destructive" className="text-xs gap-1" disabled={actionLoading === sub.id} onClick={() => deactivateSubscription(sub)}>
                          {actionLoading === sub.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                          השבת
                        </Button>
                      ) : (
                        <Button size="sm" className="text-xs gap-1 bg-emerald-600 hover:bg-emerald-700" disabled={actionLoading === sub.id} onClick={() => activateSubscription(sub)}>
                          {actionLoading === sub.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                          הפעל (שולם)
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
