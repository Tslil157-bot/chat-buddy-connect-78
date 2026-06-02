import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Building2, Users, TrendingUp, MessageCircle, BarChart3, CheckCircle2, AlertTriangle, Code, Crown, Zap, Sparkles, Rocket, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { format, subDays, startOfDay, parseISO } from "date-fns";
import { he } from "date-fns/locale";

interface Lead {
  id: string;
  business_id: string;
  created_at: string;
  chat_history?: { sender: string; text: string }[];
}

interface BusinessInfo {
  id: string;
  name: string;
  is_active: boolean;
  whatsapp_number?: string;
}

const CHART_COLORS = [
  "hsl(262, 83%, 58%)",
  "hsl(330, 80%, 60%)",
  "hsl(185, 96%, 55%)",
  "hsl(38, 92%, 50%)",
  "hsl(152, 76%, 42%)",
  "hsl(4, 80%, 55%)",
];

const Overview = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [businesses, setBusinesses] = useState<BusinessInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [subscription, setSubscription] = useState<{
    plan: string;
    status: string;
    trial_end_date: string;
  } | null>(null);
  const [monthlyLeadCount, setMonthlyLeadCount] = useState(0);
  const [allSubs, setAllSubs] = useState<{
    business_id: string | null;
    plan: string;
    status: string;
    trial_end_date: string;
    customer_name: string;
    customer_email?: string;
  }[]>([]);
  const [leadsPerBiz, setLeadsPerBiz] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      // Check if user is admin
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      setIsAdmin(!!roleData);

      const { data: bizData } = await supabase.from("businesses").select("id, name, is_active, whatsapp_number");
      const bizList = bizData || [];
      setBusinesses(bizList);

      let leadsData: any[] | null = null;
      if (bizList.length > 0) {
        const res = await supabase
          .from("leads")
          .select("id, business_id, created_at, chat_history")
          .in("business_id", bizList.map(b => b.id))
          .order("created_at", { ascending: true });
        leadsData = res.data;
        setLeads(leadsData || []);

        // Count leads this calendar month
        const monthStart = new Date();
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        const thisMonthLeads = (leadsData || []).filter(
          (l: any) => new Date(l.created_at) >= monthStart
        ).length;
        setMonthlyLeadCount(thisMonthLeads);
      }

      // Fetch subscriptions
      if (!!roleData) {
        // Admin: fetch all subscriptions
        const { data: allSubData } = await supabase
          .from("subscriptions")
          .select("business_id, plan, status, trial_end_date, customer_name, customer_email");
        setAllSubs(allSubData || []);

        // Monthly leads per business
        const monthStart = new Date();
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        const perBiz: Record<string, number> = {};
        (leadsData || []).forEach((l: any) => {
          if (new Date(l.created_at) >= monthStart) {
            perBiz[l.business_id] = (perBiz[l.business_id] || 0) + 1;
          }
        });
        setLeadsPerBiz(perBiz);
      } else {
        // Owner: fetch own subscription
        const { data: subData } = await supabase
          .from("subscriptions")
          .select("plan, status, trial_end_date")
          .eq("user_id", user.id)
          .maybeSingle();
        setSubscription(subData);
      }

      setLoading(false);
    };
    fetchData();
  }, [user]);

  // Last 14 days trend
  const trendData = useMemo(() => {
    const days: { date: string; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const day = startOfDay(subDays(new Date(), i));
      const dayStr = format(day, "yyyy-MM-dd");
      const label = format(day, "dd/MM", { locale: he });
      const count = leads.filter(l => format(parseISO(l.created_at), "yyyy-MM-dd") === dayStr).length;
      days.push({ date: label, count });
    }
    return days;
  }, [leads]);

  // Per-business breakdown
  const bizBreakdown = useMemo(() => {
    const bizMap = Object.fromEntries(businesses.map(b => [b.id, b.name]));
    const counts: Record<string, number> = {};
    leads.forEach(l => {
      const name = bizMap[l.business_id] || "אחר";
      counts[name] = (counts[name] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [leads, businesses]);

  // Chat usage stats per business (admin)
  const chatUsageStats = useMemo(() => {
    if (!isAdmin) return [];
    const bizMap = Object.fromEntries(businesses.map(b => [b.id, b.name]));
    const stats: Record<string, { name: string; totalConversations: number; totalMessages: number; userMessages: number; botMessages: number }> = {};
    leads.forEach(l => {
      const bizName = bizMap[l.business_id] || "אחר";
      if (!stats[l.business_id]) {
        stats[l.business_id] = { name: bizName, totalConversations: 0, totalMessages: 0, userMessages: 0, botMessages: 0 };
      }
      stats[l.business_id].totalConversations++;
      const history = Array.isArray(l.chat_history) ? l.chat_history : [];
      history.forEach((msg: any) => {
        stats[l.business_id].totalMessages++;
        if (msg.sender === "user") stats[l.business_id].userMessages++;
        else stats[l.business_id].botMessages++;
      });
    });
    return Object.values(stats).sort((a, b) => b.totalMessages - a.totalMessages);
  }, [leads, businesses, isAdmin]);

  const activeCount = businesses.filter(b => b.is_active).length;
  const hasLeads = leads.length > 0;

  const planLabels: Record<string, string> = { basic: "בסיסי", pro: "מתקדם", premium: "פרימיום" };
  const planLimits: Record<string, number> = { basic: 50, pro: 200, premium: -1 };
  const planIcons: Record<string, any> = { basic: Zap, pro: Sparkles, premium: Crown };

  const currentPlan = subscription?.plan || "basic";
  const leadLimit = planLimits[currentPlan] ?? 50;
  const PlanIcon = planIcons[currentPlan] || Zap;
  const usagePercent = leadLimit === -1 ? 0 : Math.min(100, Math.round((monthlyLeadCount / leadLimit) * 100));

  const cards = [
    { label: "עסקים", value: businesses.length, icon: Building2, color: "from-primary to-primary/70" },
    { label: "עסקים פעילים", value: activeCount, icon: TrendingUp, color: "from-green-500 to-emerald-600" },
    { label: "לידים", value: leads.length, icon: Users, color: "from-amber-500 to-orange-600" },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-sm font-bold text-foreground">{payload[0].value} לידים</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">שלום! 👋</h1>
        <p className="text-muted-foreground">הנה סיכום המערכת שלך</p>
      </div>

      {/* WhatsApp missing warning */}
      {!loading && (() => {
        const missingWhatsApp = businesses.filter(
          (b) => b.is_active && (!b.whatsapp_number || b.whatsapp_number.trim() === "")
        );
        if (missingWhatsApp.length === 0) return null;
        return (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 flex items-start gap-3">
            <Phone className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground mb-1">
                חסר מספר WhatsApp ב-{missingWhatsApp.length} {missingWhatsApp.length === 1 ? "עסק" : "עסקים"}
              </h3>
              <p className="text-sm text-muted-foreground mb-2">
                לידים מהצ'אט לא יישלחו לוואטסאפ עד שתוסיף מספר. ההתראות עדיין יישלחו במייל ול-CRM.
              </p>
              <div className="flex flex-wrap gap-2 mb-2">
                {missingWhatsApp.slice(0, 5).map((b) => (
                  <span key={b.id} className="text-xs bg-card border border-border rounded px-2 py-1 text-foreground">
                    {b.name}
                  </span>
                ))}
                {missingWhatsApp.length > 5 && (
                  <span className="text-xs text-muted-foreground">+{missingWhatsApp.length - 5} נוספים</span>
                )}
              </div>
              <Link
                to={isAdmin ? "/dashboard/businesses" : `/dashboard/businesses/${missingWhatsApp[0].id}/edit`}
                className="text-sm font-medium text-primary hover:underline"
              >
                {isAdmin ? "נהל עסקים →" : "הוסף מספר עכשיו →"}
              </Link>
            </div>
          </div>
        );
      })()}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-card rounded-xl border border-border p-5 hover:shadow-card-hover transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{card.label}</span>
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-primary-foreground" />
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground">{loading ? "—" : card.value}</div>
          </div>
        ))}
      </div>

      {/* Admin: Trial status tracker - 30 day free trials */}
      {!loading && isAdmin && (
        (() => {
          const now = Date.now();
          const DAY_MS = 24 * 60 * 60 * 1000;
          const trialSubs = allSubs.filter(s => s.status === "trial");
          const expiredSubs = allSubs.filter(s => {
            const end = new Date(s.trial_end_date).getTime();
            return s.status === "expired" || (s.status === "trial" && end < now);
          });
          const endingSoon = trialSubs
            .map(s => ({ ...s, daysLeft: Math.ceil((new Date(s.trial_end_date).getTime() - now) / DAY_MS) }))
            .filter(s => s.daysLeft >= 0 && s.daysLeft <= 7)
            .sort((a, b) => a.daysLeft - b.daysLeft);

          return (
            <div className="rounded-xl border border-primary/30 bg-card p-5 overflow-hidden relative">
              <div className="absolute inset-0 gradient-hero opacity-10 pointer-events-none" />
              <div className="relative flex items-start justify-between gap-4 mb-4 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl gradient-cta flex items-center justify-center">
                    <Rocket className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">מבצע השקה – 30 יום חינם</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      מעקב אחרי לקוחות שסיימו או עומדים לסיים את תקופת הניסיון
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 text-center">
                  <div>
                    <div className="text-2xl font-black text-foreground font-display">{trialSubs.length}</div>
                    <div className="text-xs text-muted-foreground">בניסיון</div>
                  </div>
                  <div>
                    <div className="text-2xl font-black text-amber-500 font-display">{endingSoon.length}</div>
                    <div className="text-xs text-muted-foreground">מסתיים בקרוב</div>
                  </div>
                  <div>
                    <div className="text-2xl font-black text-destructive font-display">{expiredSubs.length}</div>
                    <div className="text-xs text-muted-foreground">פג תוקף</div>
                  </div>
                </div>
              </div>

              {(endingSoon.length > 0 || expiredSubs.length > 0) && (
                <div className="relative space-y-2 mt-3">
                  {endingSoon.slice(0, 5).map((s, i) => (
                    <div key={`soon-${i}`} className="flex items-center justify-between gap-3 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30">
                      <div className="text-sm">
                        <span className="font-medium text-foreground">{s.customer_name || s.customer_email}</span>
                        {s.customer_email && <span className="text-xs text-muted-foreground mr-2">{s.customer_email}</span>}
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500 text-white font-bold whitespace-nowrap">
                        {s.daysLeft === 0 ? "מסתיים היום" : `${s.daysLeft} ימים נותרו`}
                      </span>
                    </div>
                  ))}
                  {expiredSubs.slice(0, 5).map((s, i) => (
                    <div key={`exp-${i}`} className="flex items-center justify-between gap-3 p-2 rounded-lg bg-destructive/10 border border-destructive/30">
                      <div className="text-sm">
                        <span className="font-medium text-foreground">{s.customer_name || s.customer_email}</span>
                        {s.customer_email && <span className="text-xs text-muted-foreground mr-2">{s.customer_email}</span>}
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-destructive text-destructive-foreground font-bold whitespace-nowrap">
                        סיים 30 יום
                      </span>
                    </div>
                  ))}
                  {(endingSoon.length > 5 || expiredSubs.length > 5) && (
                    <Link to="/dashboard/subscriptions" className="block text-center text-xs text-primary hover:underline pt-1">
                      צפי בכל הרשימה במנויים →
                    </Link>
                  )}
                </div>
              )}

              {endingSoon.length === 0 && expiredSubs.length === 0 && (
                <p className="relative text-sm text-muted-foreground text-center py-2">
                  אין כרגע ניסיונות שעומדים להסתיים או שפג תוקפם 🎉
                </p>
              )}
            </div>
          );
        })()
      )}

      {/* Admin: per-business subscription cards */}
      {!loading && isAdmin && allSubs.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            חבילות לפי עסק
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {allSubs.map((sub, idx) => {
              const biz = businesses.find(b => b.id === sub.business_id);
              const bizMonthly = sub.business_id ? (leadsPerBiz[sub.business_id] || 0) : 0;
              const limit = planLimits[sub.plan] ?? 50;
              const usage = limit === -1 ? 0 : Math.min(100, Math.round((bizMonthly / limit) * 100));
              const SubIcon = planIcons[sub.plan] || Zap;

              return (
                <div key={idx} className="bg-card rounded-xl border border-border p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
                      <SubIcon className="w-4 h-4 text-primary-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-foreground text-sm truncate">{biz?.name || sub.customer_name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {planLabels[sub.plan] || sub.plan} · {sub.status === "trial"
                          ? `ניסיון עד ${format(new Date(sub.trial_end_date), "dd/MM/yyyy")}`
                          : sub.status === "active" ? "פעיל (שולם)" : "פג תוקף"}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">לידים החודש</span>
                      <span className="font-bold text-foreground">{bizMonthly} / {limit === -1 ? "∞" : limit}</span>
                    </div>
                    {limit !== -1 && (
                      <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            usage >= 90 ? "bg-destructive" : usage >= 70 ? "bg-amber-500" : "bg-primary"
                          }`}
                          style={{ width: `${usage}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Admin: Chat usage stats per business */}
      {!loading && isAdmin && chatUsageStats.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-primary" />
            שימוש בצ׳אט לפי עסק
          </h2>
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-right px-4 py-3 text-muted-foreground font-medium">עסק</th>
                    <th className="text-center px-4 py-3 text-muted-foreground font-medium">שיחות</th>
                    <th className="text-center px-4 py-3 text-muted-foreground font-medium">הודעות</th>
                    <th className="text-center px-4 py-3 text-muted-foreground font-medium">משתמש</th>
                    <th className="text-center px-4 py-3 text-muted-foreground font-medium">בוט</th>
                    <th className="text-center px-4 py-3 text-muted-foreground font-medium">ממוצע/שיחה</th>
                  </tr>
                </thead>
                <tbody>
                  {chatUsageStats.map((stat, idx) => (
                    <tr key={idx} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{stat.name}</td>
                      <td className="px-4 py-3 text-center text-foreground">{stat.totalConversations}</td>
                      <td className="px-4 py-3 text-center font-bold text-foreground">{stat.totalMessages}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">{stat.userMessages}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">{stat.botMessages}</td>
                      <td className="px-4 py-3 text-center text-primary font-medium">
                        {stat.totalConversations > 0 ? (stat.totalMessages / stat.totalConversations).toFixed(1) : "0"}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-muted/30">
                    <td className="px-4 py-3 font-bold text-foreground">סה״כ</td>
                    <td className="px-4 py-3 text-center font-bold text-foreground">{chatUsageStats.reduce((s, r) => s + r.totalConversations, 0)}</td>
                    <td className="px-4 py-3 text-center font-bold text-foreground">{chatUsageStats.reduce((s, r) => s + r.totalMessages, 0)}</td>
                    <td className="px-4 py-3 text-center font-bold text-muted-foreground">{chatUsageStats.reduce((s, r) => s + r.userMessages, 0)}</td>
                    <td className="px-4 py-3 text-center font-bold text-muted-foreground">{chatUsageStats.reduce((s, r) => s + r.botMessages, 0)}</td>
                    <td className="px-4 py-3 text-center font-bold text-primary">
                      {chatUsageStats.reduce((s, r) => s + r.totalConversations, 0) > 0
                        ? (chatUsageStats.reduce((s, r) => s + r.totalMessages, 0) / chatUsageStats.reduce((s, r) => s + r.totalConversations, 0)).toFixed(1)
                        : "0"}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Owner: single subscription card - hidden for add-business signups */}
      {!loading && !isAdmin && user?.user_metadata?.signup_source !== "add-business" && !subscription && (
        <div className="bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <Zap className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-bold text-foreground">חבילה חינמית</h3>
                <p className="text-xs text-muted-foreground">שדרג כדי לנהל לידים ולהשתמש בכל הפיצ׳רים</p>
              </div>
            </div>
            <Link to="/upgrade" className="inline-flex items-center gap-2 gradient-cta text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
              <Crown className="w-4 h-4" />
              שדרג עכשיו
            </Link>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">לידים החודש</span>
              <span className="font-bold text-foreground">{monthlyLeadCount} / ∞</span>
            </div>
          </div>
        </div>
      )}
      {!loading && !isAdmin && user?.user_metadata?.signup_source !== "add-business" && subscription && (
        <div className="bg-card rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
                <PlanIcon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-bold text-foreground">חבילה: {planLabels[currentPlan] || currentPlan}</h3>
                <p className="text-xs text-muted-foreground">
                  {subscription.status === "trial"
                    ? `תקופת ניסיון – נגמרת ב-${format(new Date(subscription.trial_end_date), "dd/MM/yyyy")}`
                    : subscription.status === "active" ? "מנוי פעיל" : "המנוי פג תוקף"}
                </p>
              </div>
            </div>
            <Link to="/upgrade" className="text-xs text-primary hover:underline font-medium">
              {subscription.status === "active" ? "שנה חבילה" : "שדרג עכשיו"}
            </Link>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">לידים החודש</span>
              <span className="font-bold text-foreground">{monthlyLeadCount} / {leadLimit === -1 ? "∞" : leadLimit}</span>
            </div>
            {leadLimit !== -1 && (
              <div className="w-full h-2.5 rounded-full bg-secondary overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    usagePercent >= 90 ? "bg-destructive" : usagePercent >= 70 ? "bg-amber-500" : "bg-primary"
                  }`}
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            )}
            {leadLimit !== -1 && usagePercent >= 90 && (
              <p className="text-xs text-destructive font-medium">
                ⚠️ עומד להגיע למגבלת הלידים – <Link to="/upgrade" className="underline">שדרג את החבילה</Link>
              </p>
            )}
          </div>
        </div>
      )}

      {!loading && !isAdmin && businesses.length > 0 && (
        <div className={`rounded-xl border p-4 flex items-center gap-4 ${
          hasLeads
            ? "bg-green-500/10 border-green-500/30"
            : "bg-amber-500/10 border-amber-500/30"
        }`}>
          {hasLeads ? (
            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-foreground text-sm">
              {hasLeads ? "✅ הסקריפט מוטמע ופעיל!" : "⚠️ הסקריפט עדיין לא מוטמע"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {hasLeads
                ? `הצ'אט פעיל ואוסף לידים — ${leads.length} לידים עד כה`
                : "עדיין לא התקבלו לידים. הטמע את הסקריפט באתר שלך כדי להתחיל לאסוף לידים"}
            </p>
          </div>
          {!hasLeads && (
            <Link
              to="/dashboard/embed"
              className="inline-flex items-center gap-2 gradient-cta text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
            >
              <Code className="w-4 h-4" />
              הטמע עכשיו
            </Link>
          )}
        </div>
      )}
      {!loading && leads.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Trend chart */}
          <div className="lg:col-span-2 bg-card rounded-xl border border-border p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-primary" />
              <h2 className="font-bold text-foreground">לידים ב-14 ימים אחרונים</h2>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(262, 83%, 58%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: "hsl(240, 5%, 55%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "hsl(240, 5%, 55%)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="hsl(262, 83%, 58%)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorLeads)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pie chart */}
          <div className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-primary" />
              <h2 className="font-bold text-foreground">לפי עסק</h2>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={bizBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  dataKey="value"
                  paddingAngle={3}
                  stroke="none"
                >
                  {bizBreakdown.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg">
                          <p className="text-xs text-foreground font-medium">{payload[0].name}</p>
                          <p className="text-sm font-bold text-primary">{payload[0].value} לידים</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {bizBreakdown.slice(0, 4).map((biz, i) => (
                <div key={biz.name} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                  <span className="text-muted-foreground truncate flex-1">{biz.name}</span>
                  <span className="text-foreground font-medium">{biz.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick start */}
      {!loading && businesses.length === 0 && (
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="text-lg font-bold text-foreground mb-2">מתחילים?</h2>
          <p className="text-muted-foreground text-sm mb-4">צור את העסק הראשון שלך והתחל לאסוף לידים</p>
          <Link
            to="/dashboard/businesses"
            className="inline-flex items-center gap-2 gradient-cta text-primary-foreground px-5 py-2.5 rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            <MessageCircle className="w-4 h-4" />
            צור עסק חדש
          </Link>
        </div>
      )}
    </div>
  );
};

export default Overview;
