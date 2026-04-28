import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import EmbeddableChatWindow from "@/components/chat/EmbeddableChatWindow";

type Business = Database["public"]["Tables"]["businesses"]["Row"];

const READY_MESSAGE = { type: "chatflow-ready" } as const;

const EmbedWidget = () => {
  const { businessId } = useParams<{ businessId: string }>();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    if (!businessId) {
      setLoading(false);
      return;
    }

    const notifyParentReady = () => {
      if (window.parent !== window) {
        window.parent.postMessage(READY_MESSAGE, "*");
      }
    };

    const loadBusiness = async () => {
      try {
        const { data, error } = await supabase
          .from("businesses")
          .select("*")
          .eq("id", businessId)
          .eq("is_active", true)
          .maybeSingle();

        if (cancelled) return;

        if (error) {
          console.error("Embed widget failed to load business", error);
          setBusiness(null);
          notifyParentReady();
          return;
        }

        setBusiness(data ?? null);
        notifyParentReady();
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    // Fallback: signal ready quickly so the host widget hides its spinner
    // even if the business fetch is unusually slow.
    const timeoutId = window.setTimeout(() => {
      if (!cancelled) {
        notifyParentReady();
      }
    }, 400);

    loadBusiness();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [businessId]);

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!business) return <div className="flex items-center justify-center h-screen text-muted-foreground">Widget not found</div>;

  return <EmbeddableChatWindow business={business} />;
};

export default EmbedWidget;
