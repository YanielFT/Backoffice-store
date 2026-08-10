"use server";

import { revalidatePath } from "next/cache";

import { createServerActionClient } from "@/lib/supabase/server-action";
import { ServerActionResponse } from "@/types/server-action";

export async function updateStaffStatus(
  staffId: string,
  newStatus: "pending" | "active" | "disabled",
): Promise<ServerActionResponse> {
  const supabase = await createServerActionClient();

  const { error: dbError } = await supabase
    .from("staff")
    .update({ status: newStatus })
    .eq("id", staffId);

  if (dbError) {
    console.error("Database update failed:", dbError);
    return { dbError: "Falló la actualización del estado del usuario." };
  }

  revalidatePath("/staff");

  return { success: true };
}
