import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

export function useLeadNotifications() {
  const { toast } = useToast();
  const { user } = useAuth();
  const businessIdsRef = useRef<string[]>([]);

  useEffect(() => {
    if (!user) return;

    // Fetch user's business IDs
    const fetchBizIds = async () => {
      const { data } = await supabase.from("businesses").select("id");
      businessIdsRef.current = (data || []).map((b) => b.id);
    };
    fetchBizIds();

    const channel = supabase
      .channel("leads-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "leads" },
        (payload) => {
          const newLead = payload.new as { business_id: string; collected_data: Record<string, string> };
          if (businessIdsRef.current.includes(newLead.business_id)) {
            const name = newLead.collected_data?.["שם"] || newLead.collected_data?.["name"] || "";
            toast({
              title: "🔔 ליד חדש נכנס!",
              description: name ? `שם: ${name}` : "ליד חדש התקבל במערכת",
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, toast]);
}
