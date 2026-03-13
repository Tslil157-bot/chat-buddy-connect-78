import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Building2, Users, TrendingUp, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";

const Overview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ businesses: 0, leads: 0, activeBusinesses: 0 });

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const { count: bizCount } = await supabase.from("businesses").select("*", { count: "exact", head: true });
      const { count: activeCount } = await supabase.from("businesses").select("*", { count: "exact", head: true }).eq("is_active", true);
      
      // Get leads count for user's businesses
      const { data: bizIds } = await supabase.from("businesses").select("id");
      let leadCount = 0;
      if (bizIds && bizIds.length > 0) {
        const { count } = await supabase.from("leads").select("*", { count: "exact", head: true }).in("business_id", bizIds.map(b => b.id));
        leadCount = count || 0;
      }
      
      setStats({ businesses: bizCount || 0, leads: leadCount, activeBusinesses: activeCount || 0 });
    };
    fetchStats();
  }, [user]);

  const cards = [
    { label: "עסקים", value: stats.businesses, icon: Building2, color: "from-primary to-primary/70" },
    { label: "עסקים פעילים", value: stats.activeBusinesses, icon: TrendingUp, color: "from-green-500 to-emerald-600" },
    { label: "לידים", value: stats.leads, icon: Users, color: "from-amber-500 to-orange-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">שלום! 👋</h1>
        <p className="text-muted-foreground">הנה סיכום המערכת שלך</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-card rounded-xl border border-border p-5 hover:shadow-card-hover transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{card.label}</span>
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-primary-foreground" />
              </div>
            </div>
            <div className="text-3xl font-bold text-foreground">{card.value}</div>
          </div>
        ))}
      </div>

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
    </div>
  );
};

export default Overview;
