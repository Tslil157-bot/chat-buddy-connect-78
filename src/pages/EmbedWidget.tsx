import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import EmbeddableChatWindow from "@/components/chat/EmbeddableChatWindow";

type Business = Database["public"]["Tables"]["businesses"]["Row"];

const EmbedWidget = () => {
  const { businessId } = useParams<{ businessId: string }>();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!businessId) return;
    supabase
      .from("businesses")
      .select("*")
      .eq("id", businessId)
      .eq("is_active", true)
      .single()
      .then(({ data }) => {
        setBusiness(data);
        setLoading(false);
      });
  }, [businessId]);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!business) return <div className="flex items-center justify-center h-screen text-muted-foreground">Widget not found</div>;

  return <EmbeddableChatWindow business={business} />;
};

export default EmbedWidget;
