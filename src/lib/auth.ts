import { supabase } from "@/integrations/supabase/client";

// Reads the signed-in user's own role row; the database only ever returns their own.
export async function isCurrentUserAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) return false;
  return data !== null;
}
