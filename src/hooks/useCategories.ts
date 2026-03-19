import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface BusinessCategory {
  id: string;
  value: string;
  label: string;
  emoji: string;
  sort_order: number;
  description: string;
  group_name: string;
}

export function useCategories() {
  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    const { data } = await supabase
      .from("business_categories")
      .select("*")
      .order("sort_order", { ascending: true });
    setCategories(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return { categories, loading, refetch: fetchCategories };
}
