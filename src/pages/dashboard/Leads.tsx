import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { Download, Search, Building2, ChevronDown, ChevronUp, CalendarDays, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { startOfDay, startOfWeek, startOfMonth, isAfter } from "date-fns";

interface Lead {
  id: string;
  business_id: string;
  collected_data: Record<string, string>;
  source_url: string | null;
  created_at: string;
  business_name?: string;
}

type DateFilter = "all" | "today" | "week" | "month";

const Leads = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [businessFilter, setBusinessFilter] = useState<string>("all");
  const [businessNames, setBusinessNames] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchLeads = async () => {
      const { data: businesses } = await supabase.from("businesses").select("id, name");
      if (!businesses || businesses.length === 0) { setLoading(false); return; }

      setBusinessNames(businesses);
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

  const getDateThreshold = (filter: DateFilter): Date | null => {
    const now = new Date();
    switch (filter) {
      case "today": return startOfDay(now);
      case "week": return startOfWeek(now, { weekStartsOn: 0 });
      case "month": return startOfMonth(now);
      default: return null;
    }
  };

  const filteredLeads = leads.filter(l => {
    // Date filter
    const threshold = getDateThreshold(dateFilter);
    if (threshold && !isAfter(new Date(l.created_at), threshold)) return false;

    // Business filter
    if (businessFilter !== "all" && l.business_id !== businessFilter) return false;

    // Text search
    const searchLower = search.toLowerCase();
    if (searchLower) {
      return l.business_name?.toLowerCase().includes(searchLower) ||
        JSON.stringify(l.collected_data).toLowerCase().includes(searchLower);
    }
    return true;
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
    const data = filteredLeads;
    if (data.length === 0) return;
    const allKeys = [...new Set(data.flatMap(l => Object.keys(l.collected_data)))];
    const header = ["תאריך", "עסק", ...allKeys, "מקור"].join(",");
    const rows = data.map(l => [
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

  const dateFilterOptions: { key: DateFilter; label: string }[] = [
    { key: "all", label: "הכל" },
    { key: "today", label: "היום" },
    { key: "week", label: "השבוע" },
    { key: "month", label: "החודש" },
  ];

  return (
    <div className="space-y-5" dir="rtl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">לידים</h1>
          <p className="text-muted-foreground text-sm">{filteredLeads.length} מתוך {leads.length} לידים</p>
        </div>
        <Button onClick={exportCSV} variant="outline" disabled={filteredLeads.length === 0}>
          <Download className="w-4 h-4 ml-2" /> ייצוא CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="חיפוש לידים..."
            className="pr-10"
          />
        </div>

        <div className="flex gap-2">
          {/* Date filter pills */}
          <div className="flex rounded-lg border border-border overflow-hidden">
            {dateFilterOptions.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setDateFilter(opt.key)}
                className={`px-3 py-2 text-xs font-medium transition-colors ${
                  dateFilter === opt.key
                    ? "gradient-cta text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Business filter */}
          {businessNames.length > 1 && (
            <select
              value={businessFilter}
              onChange={(e) => setBusinessFilter(e.target.value)}
              className="h-auto rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground"
            >
              <option value="all">כל העסקים</option>
              {businessNames.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : Object.keys(groupedLeads).length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <p className="text-muted-foreground">{search || dateFilter !== "all" ? "לא נמצאו תוצאות" : "עדיין אין לידים"}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedLeads).map(([businessName, businessLeads]) => {
            const isCollapsed = collapsedGroups.has(businessName);
            return (
              <div key={businessName} className="rounded-xl border border-border overflow-hidden bg-card">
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
