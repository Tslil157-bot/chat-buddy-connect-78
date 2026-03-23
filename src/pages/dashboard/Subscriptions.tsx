import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Search, Calendar, Mail, Globe, User, Loader2, CheckCircle, XCircle } from "lucide-react";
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

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  trial: { label: "תקופת ניסיון", variant: "default" },
  active: { label: "פעיל", variant: "secondary" },
  expired: { label: "פג תוקף", variant: "destructive" },
  cancelled: { label: "בוטל", variant: "outline" },
};

const planLabels: Record<string, string> = {
  basic: "בסיסי",
  pro: "מתקדם",
  premium: "פרימיום",
};

const Subscriptions = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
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
      // Update subscription to active
      await supabase
        .from("subscriptions")
        .update({ status: "active", activated_at: new Date().toISOString() })
        .eq("id", sub.id);

      // Reactivate the business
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

  const filtered = subs.filter(
    (s) =>
      s.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      s.customer_email.toLowerCase().includes(search.toLowerCase())
  );

  const getDaysLeft = (endDate: string) => {
    const days = Math.ceil((new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit", year: "numeric" });

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-black text-foreground">ניהול מנויים</h1>
        <p className="text-muted-foreground text-sm mt-1">מעקב אחר כל הנרשמים, סטטוס תקופת ניסיון ותאריכי סיום</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "סה״כ נרשמים", value: subs.length, color: "text-foreground" },
          { label: "תקופת ניסיון", value: subs.filter((s) => s.status === "trial").length, color: "text-primary" },
          { label: "פעילים", value: subs.filter((s) => s.status === "active").length, color: "text-green-400" },
          { label: "פג תוקף", value: subs.filter((s) => s.status === "expired").length, color: "text-destructive" },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-xl p-4 text-center">
            <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="חפש לפי שם או אימייל..."
          className="pr-9 bg-secondary border-border"
        />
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
                  <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> שם</span>
                </TableHead>
                <TableHead className="text-right">
                  <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> אימייל</span>
                </TableHead>
                <TableHead className="text-right">חבילה</TableHead>
                <TableHead className="text-right">סטטוס</TableHead>
                <TableHead className="text-right">
                  <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> התחלה</span>
                </TableHead>
                <TableHead className="text-right">סיום ניסיון</TableHead>
                <TableHead className="text-right">ימים שנותרו</TableHead>
                <TableHead className="text-right">
                  <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> אתר</span>
                </TableHead>
                <TableHead className="text-right">פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((sub) => {
                const daysLeft = getDaysLeft(sub.trial_end_date);
                const statusInfo = statusLabels[sub.status] || { label: sub.status, variant: "outline" as const };
                return (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium text-foreground">{sub.customer_name}</TableCell>
                    <TableCell className="text-muted-foreground text-sm" dir="ltr">{sub.customer_email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{planLabels[sub.plan] || sub.plan}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusInfo.variant} className="text-xs">{statusInfo.label}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(sub.trial_start_date)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(sub.trial_end_date)}</TableCell>
                    <TableCell>
                      {sub.status === "trial" ? (
                        <span className={`text-sm font-bold ${daysLeft <= 5 ? "text-destructive" : "text-primary"}`}>
                          {daysLeft > 0 ? `${daysLeft} ימים` : "מסתיים היום"}
                        </span>
                      ) : sub.status === "active" ? (
                        <span className="text-sm text-emerald-500">—</span>
                      ) : (
                        <span className="text-sm text-muted-foreground">הסתיים</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {sub.customer_website ? (
                        <a href={sub.customer_website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline" dir="ltr">
                          {sub.customer_website.replace(/^https?:\/\//, "")}
                        </a>
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </TableCell>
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
