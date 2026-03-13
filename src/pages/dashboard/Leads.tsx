import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { Download, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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
    <div className="space-y-6">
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
      ) : filteredLeads.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <p className="text-muted-foreground">{search ? "לא נמצאו תוצאות" : "עדיין אין לידים"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLeads.map((lead) => (
            <div key={lead.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">{lead.business_name}</span>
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
      )}
    </div>
  );
};

export default Leads;
