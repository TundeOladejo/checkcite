import { createClient } from "@/lib/supabase/client";

const supabase = createClient();

export const fetchEscalations = async () => {
  const { data, error } = await supabase
    .from("Escalation")
    .select("*");

  if (error) {
    console.error("Error fetching escalations:", error);
    throw error;
  }

  return data || [];
};
