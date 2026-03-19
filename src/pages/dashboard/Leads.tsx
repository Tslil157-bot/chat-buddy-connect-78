import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { Download, Search, MousePointerClick, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { startOfDay, startOfWeek, startOfMonth, isAfter } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Lead {
  id: string;
  business_id: string;
  collected_data: Record<string, string>;
  source_url: string | null;
  created_at: string;
  trigger_type: string;
  time_on_page_seconds: number | null;
  business_name?: string;
}

type DateFilter = "all" | "today" | "week" | "month";

const Leads = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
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

      setLeads((data || []).map(l => ({
        ...l,
        business_name: bizMap[l.business_id],
        collected_data: l.collected_data as Record<string, string>,
        trigger_type: (l as any).trigger_type || "chat",
        time_on_page_seconds: (l as any).time_on_page_seconds ?? null,
      })));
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
    const threshold = getDateThreshold(dateFilter);
    if (threshold && !isAfter(new Date(l.created_at), threshold)) return false;
    if (businessFilter !== "all" && l.business_id !== businessFilter) return false;
    const searchLower = search.toLowerCase();
    if (searchLower) {
      return l.business_name?.toLowerCase().includes(searchLower) ||
        JSON.stringify(l.collected_data).toLowerCase().includes(searchLower);
    }
    return true;
  });

  // Get all unique collected_data keys for dynamic columns
  const allDataKeys = [...new Set(filteredLeads.flatMap(l => Object.keys(l.collected_data)))];

  const exportCSV = () => {
    const data = filteredLeads;
    if (data.length === 0) return;
    const header = ["תאריך", "עסק", "סוג", ...allDataKeys, "עמוד מקור", "זמן בעמוד (שניות)"].join(",");
    const rows = data.map(l => [
      format(new Date(l.created_at), "dd/MM/yyyy HH:mm"),
      l.business_name || "",
      l.trigger_type === "exit_intent" ? "נטישה" : "צ'אט",
      ...allDataKeys.map(k => l.collected_data[k] || ""),
      l.source_url || "",
      l.time_on_page_seconds ?? "",
    ].join(","));
    const csv = [header, ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `leads_${format(new Date(), "yyyyMMdd")}.csv`;
    link.click();
  };

  const formatTime = (seconds: number | null) => {
    if (seconds === null || seconds === undefined) return "—";
    if (seconds < 60) return `${seconds} שנ׳`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} דק׳ ${secs > 0 ? `${secs} שנ׳` : ""}`.trim();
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
      ) : filteredLeads.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <p className="text-muted-foreground">{search || dateFilter !== "all" ? "לא נמצאו תוצאות" : "עדיין אין לידים"}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">תאריך</TableHead>
                <TableHead className="text-right">עסק</TableHead>
                <TableHead className="text-right">סוג</TableHead>
                {allDataKeys.map(key => (
                  <TableHead key={key} className="text-right">{key}</TableHead>
                ))}
                <TableHead className="text-right">עמוד מקור</TableHead>
                <TableHead className="text-right">זמן בעמוד</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell className="text-sm whitespace-nowrap">
                    {format(new Date(lead.created_at), "dd/MM/yyyy HH:mm", { locale: he })}
                  </TableCell>
                  <TableCell className="text-sm font-medium">{lead.business_name}</TableCell>
                  <TableCell>
                    {lead.trigger_type === "exit_intent" ? (
                      <Badge variant="destructive" className="gap-1 text-xs">
                        <MousePointerClick className="w-3 h-3" />
                        נטישה
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1 text-xs">
                        <MessageCircle className="w-3 h-3" />
                        צ׳אט
                      </Badge>
                    )}
                  </TableCell>
                  {allDataKeys.map(key => (
                    <TableCell key={key} className="text-sm">
                      {lead.collected_data[key] || "—"}
                    </TableCell>
                  ))}
                  <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate" title={lead.source_url || ""}>
                    {lead.source_url ? new URL(lead.source_url).pathname : "—"}
                  </TableCell>
                  <TableCell className="text-sm">
                    {lead.trigger_type === "exit_intent" ? formatTime(lead.time_on_page_seconds) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default Leads;
