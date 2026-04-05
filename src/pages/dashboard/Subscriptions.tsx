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
import { Search, Calendar, Mail, Globe, User, Loader2, CheckCircle, XCircle, CreditCard, Clock, AlertTriangle, Filter } from "lucide-react";
import { toast } from "sonner";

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

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof Clock }> = {
  trial: { label: "תקופת ניסיון", variant: "default", icon: Clock },
  active: { label: "שולם - פעיל", variant: "secondary", icon: CheckCircle },
  expired: { label: "פג תוקף - לא שילם", variant: "destructive", icon: XCircle },
  cancelled: { label: "בוטל", variant: "outline", icon: XCircle },
};

const planLabels: Record<string, string> = {
  basic: "בסיסי",
  pro: "מתקדם",
  premium: "פרימיום",
};

const planPrices: Record<string, string> = {
  basic: "₪500",
  pro: "₪700",
  premium: "₪1,000",
};

const Subscriptions = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchSubs = async () => {
    const { data } = await supabase
      .from("subscriptions")
      .select("*")
      .order("created_at", { ascending: false });
    setSubs((data as any) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchSubs();
  }, []);

  const activateSubscription = async (sub: Subscription) => {
    setActionLoading(sub.id);
    try {
      await supabase
        .from("subscriptions")
        .update({ status: "active", activated_at: new Date().toISOString() })
        .eq("id", sub.id);

      if (sub.business_id) {
        await supabase
          .from("businesses")
          .update({ is_active: true })
          .eq("id", sub.business_id);
      }

      toast.success("המנוי הופעל והצ'אט חזר לפעולה ✅");
      await fetchSubs();
    } catch {
      toast.error("שגיאה בהפעלת המנוי");
    }
    setActionLoading(null);
  };

  const deactivateSubscription = async (sub: Subscription) => {
    setActionLoading(sub.id);
    try {
      await supabase
        .from("subscriptions")
        .update({ status: "expired" })
        .eq("id", sub.id);

      if (sub.business_id) {
        await supabase
          .from("businesses")
          .update({ is_active: false })
          .eq("id", sub.business_id);
      }

      toast.success("המנוי הושבת והצ'אט הופסק ⛔");
      await fetchSubs();
    } catch {
      toast.error("שגיאה בהשבתת המנוי");
    }
    setActionLoading(null);
  };

  if (authLoading) return null;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  const filtered = subs.filter((s) => {
    const matchesSearch =
      s.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      s.customer_email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getDaysLeft = (endDate: string) =>
    Math.ceil((new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const getDaysElapsed = (startDate: string) =>
    Math.floor((Date.now() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24));

  const getTrialProgress = (startDate: string, endDate: string) => {
    const total = (new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24);
    const elapsed = getDaysElapsed(startDate);
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit", year: "numeric" });

  const trialCount = subs.filter((s) => s.status === "trial").length;
  const activeCount = subs.filter((s) => s.status === "active").length;
  const expiredCount = subs.filter((s) => s.status === "expired").length;
  const expiredNotPaid = subs.filter((s) => s.status === "expired" && !s.activated_at).length;
  const conversionRate = subs.length > 0 ? Math.round((activeCount / subs.length) * 100) : 0;

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-black text-foreground">ניהול מנויים ותשלומים</h1>
        <p className="text-muted-foreground text-sm mt-1">מעקב מלא אחר תקופות ניסיון, תשלומים וסטטוס לקוחות</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "סה״כ נרשמים", value: subs.length, color: "text-foreground", icon: User },
          { label: "בתקופת ניסיון", value: trialCount, color: "text-primary", icon: Clock },
          { label: "שילמו - פעילים", value: activeCount, color: "text-emerald-500", icon: CreditCard },
          { label: "לא שילמו", value: expiredNotPaid, color: "text-destructive", icon: AlertTriangle },
          { label: "שיעור המרה", value: `${conversionRate}%`, color: "text-amber-500", icon: CheckCircle },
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
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="חפש לפי שם או אימייל..."
            className="pr-9 bg-secondary border-border"
          />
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
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">אין מנויים להצגה</div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/50">
                <TableHead className="text-right">
                  <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> לקוח</span>
                </TableHead>
                <TableHead className="text-right">חבילה</TableHead>
                <TableHead className="text-right">סטטוס</TableHead>
                <TableHead className="text-right">התקדמות ניסיון</TableHead>
                <TableHead className="text-right">
                  <span className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5" /> תשלום</span>
                </TableHead>
                <TableHead className="text-right">
                  <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> אתר</span>
                </TableHead>
                <TableHead className="text-right">פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((sub) => {
                const daysLeft = getDaysLeft(sub.trial_end_date);
                const daysElapsed = getDaysElapsed(sub.trial_start_date);
                const progress = getTrialProgress(sub.trial_start_date, sub.trial_end_date);
                const statusInfo = statusLabels[sub.status] || { label: sub.status, variant: "outline" as const, icon: Clock };
                const StatusIcon = statusInfo.icon;

                return (
                  <TableRow key={sub.id} className={sub.status === "expired" && !sub.activated_at ? "bg-destructive/5" : ""}>
                    {/* Customer info */}
                    <TableCell>
                      <div>
                        <div className="font-medium text-foreground">{sub.customer_name}</div>
                        <div className="text-xs text-muted-foreground" dir="ltr">{sub.customer_email}</div>
                      </div>
                    </TableCell>

                    {/* Plan */}
                    <TableCell>
                      <div>
                        <Badge variant="outline" className="text-xs">{planLabels[sub.plan] || sub.plan}</Badge>
                        <div className="text-xs text-muted-foreground mt-1">{planPrices[sub.plan] || ""}/חודש</div>
                      </div>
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
                          <Progress
                            value={progress}
                            className={`h-2 ${progress > 80 ? "[&>div]:bg-destructive" : progress > 60 ? "[&>div]:bg-amber-500" : ""}`}
                          />
                          <div className="flex justify-between text-[10px] text-muted-foreground">
                            <span>יום {daysElapsed}/30</span>
                            <span className={daysLeft <= 5 ? "text-destructive font-bold" : ""}>
                              {daysLeft > 0 ? `נותרו ${daysLeft}` : "מסתיים היום!"}
                            </span>
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {formatDate(sub.trial_start_date)} — {formatDate(sub.trial_end_date)}
                          </div>
                        </div>
                      ) : sub.status === "expired" ? (
                        <div className="text-xs">
                          <span className="text-destructive font-semibold">הסתיים ב-{formatDate(sub.trial_end_date)}</span>
                          <div className="text-muted-foreground text-[10px] mt-0.5">
                            לפני {Math.abs(daysLeft)} ימים
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-muted-foreground">
                          {sub.activated_at && (
                            <span className="text-emerald-500">הופעל ב-{formatDate(sub.activated_at)}</span>
                          )}
                        </div>
                      )}
                    </TableCell>

                    {/* Payment */}
                    <TableCell>
                      {sub.status === "active" && sub.activated_at ? (
                        <div className="flex items-center gap-1 text-emerald-500">
                          <CreditCard className="w-3.5 h-3.5" />
                          <span className="text-xs font-semibold">שולם ✓</span>
                        </div>
                      ) : sub.status === "expired" ? (
                        <div className="flex items-center gap-1 text-destructive">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span className="text-xs font-semibold">לא שילם</span>
                        </div>
                      ) : sub.status === "trial" ? (
                        <span className="text-xs text-muted-foreground">ממתין</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>

                    {/* Website */}
                    <TableCell>
                      {sub.customer_website ? (
                        <a href={sub.customer_website} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline" dir="ltr">
                          {sub.customer_website.replace(/^https?:\/\//, "").slice(0, 25)}
                        </a>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                      {sub.status === "active" ? (
                        <Button
                          size="sm"
                          variant="destructive"
                          className="text-xs gap-1"
                          disabled={actionLoading === sub.id}
                          onClick={() => deactivateSubscription(sub)}
                        >
                          {actionLoading === sub.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                          השבת
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          className="text-xs gap-1 bg-emerald-600 hover:bg-emerald-700"
                          disabled={actionLoading === sub.id}
                          onClick={() => activateSubscription(sub)}
                        >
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
