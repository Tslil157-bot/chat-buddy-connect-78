import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { Download, Search, Building2, ChevronDown, ChevronUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface Lead {
  id: string;
  business_id: string;
  collected_data: Record<string, string>;
  source_url: string | null;
  created_at: string;
  business_name?: string;
}

const Leads = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    const fetchLeads = async () => {
      const { data: businesses } = await supabase.from("businesses").select("id, name");
      if (!businesses || businesses.length === 0) { setLoading(false); return; }

      const bizMap = Object.fromEntries(businesses.map(b => [b.id, b.name]));
      const { data } = await supabase
        .from("leads")
        .select("*")
        .in("business_id", businesses.map(b => b.id))
        .order("created_at", { ascending: false });

      setLeads((data || []).map(l => ({ ...l, business_name: bizMap[l.business_id], collected_data: l.collected_data as Record<string, string> })));
      setLoading(false);
    };
    fetchLeads();
  }, [user]);

  const filteredLeads = leads.filter(l => {
    const searchLower = search.toLowerCase();
    return l.business_name?.toLowerCase().includes(searchLower) ||
      JSON.stringify(l.collected_data).toLowerCase().includes(searchLower);
  });

  // Group leads by business name
  const groupedLeads = filteredLeads.reduce<Record<string, Lead[]>>((acc, lead) => {
    const name = lead.business_name || "ללא עסק";
    if (!acc[name]) acc[name] = [];
    acc[name].push(lead);
    return acc;
  }, {});

  const toggleGroup = (name: string) => {
    setCollapsedGroups(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const exportCSV = () => {
    if (leads.length === 0) return;
    const allKeys = [...new Set(leads.flatMap(l => Object.keys(l.collected_data)))];
    const header = ["תאריך", "עסק", ...allKeys, "מקור"].join(",");
    const rows = leads.map(l => [
      format(new Date(l.created_at), "dd/MM/yyyy HH:mm"),
      l.business_name || "",
      ...allKeys.map(k => l.collected_data[k] || ""),
      l.source_url || "",
    ].join(","));
    const csv = [header, ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `leads_${format(new Date(), "yyyyMMdd")}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">לידים</h1>
          <p className="text-muted-foreground text-sm">{leads.length} לידים נאספו</p>
        </div>
        <Button onClick={exportCSV} variant="outline" disabled={leads.length === 0}>
          <Download className="w-4 h-4 ml-2" /> ייצוא CSV
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="חיפוש לידים..."
          className="pr-10"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : Object.keys(groupedLeads).length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <p className="text-muted-foreground">{search ? "לא נמצאו תוצאות" : "עדיין אין לידים"}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedLeads).map(([businessName, businessLeads]) => {
            const isCollapsed = collapsedGroups.has(businessName);
            return (
              <div key={businessName} className="rounded-xl border border-border overflow-hidden bg-card">
                {/* Group header */}
                <button
                  onClick={() => toggleGroup(businessName)}
                  className="w-full flex items-center gap-3 p-4 hover:bg-secondary/50 transition-colors"
                >
                  <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div className="flex-1 text-right">
                    <span className="font-bold text-foreground">{businessName}</span>
                    <span className="text-xs text-muted-foreground mr-2">({businessLeads.length} לידים)</span>
                  </div>
                  {isCollapsed ? (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>

                {/* Leads list */}
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border divide-y divide-border">
                        {businessLeads.map((lead) => (
                          <div key={lead.id} className="p-4 hover:bg-secondary/30 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(lead.created_at), "dd/MM/yyyy HH:mm", { locale: he })}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {Object.entries(lead.collected_data).map(([key, value]) => (
                                <div key={key} className="text-sm">
                                  <span className="text-muted-foreground">{key}: </span>
                                  <span className="text-foreground font-medium">{value}</span>
                                </div>
                              ))}
                            </div>
                            {lead.source_url && (
                              <div className="mt-2 text-xs text-muted-foreground truncate">מקור: {lead.source_url}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Leads;
