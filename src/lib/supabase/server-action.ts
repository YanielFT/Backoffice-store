import { createServerClient } from "@/lib/supabase/server";

export const createServerActionClient = async () => {
  return await createServerClient();
};
