import { SupabaseClient } from "@supabase/supabase-js";

import { Database } from "@/types/supabase";
import {
  Staff,
  StaffRolesDropdown,
  FetchStaffParams,
  FetchStaffResponse,
  SBStaff,
} from "./types";
import { queryPaginatedTable } from "@/helpers/queryPaginatedTable";

export async function fetchStaff(
  client: SupabaseClient<Database>,
  { page = 1, limit = 15, search, role }: FetchStaffParams,
): Promise<FetchStaffResponse> {
  const selectQuery = `
    *,
    staff_user_roles (
      staff_roles (
        name,
        display_name
      )
    )
  `;

  let query = client.from("staff").select(selectQuery, { count: "exact" });

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`,
    );
  }

  if (role) {
    // Pre-query: get the IDs of staff that have the requested role.
    // Using !inner here is fine because we only need the IDs, not the full role data.
    const { data: matches, error } = await client
      .from("staff_user_roles")
      .select("staff_id, staff_roles!inner(name)")
      .eq("staff_roles.name", role as "super_admin" | "admin" | "cashier");

    if (error) throw new Error(error.message);

    const staffIds = (matches ?? []).map((m) => m.staff_id);

    // If no staff match the role, return an empty result immediately.
    if (staffIds.length === 0) {
      return {
        data: [],
        pagination: {
          limit: 0,
          current: 0,
          items: 0,
          pages: 0,
          prev: null,
          next: null,
        },
      };
    }

    query = query.in("id", staffIds);
  }

  query = query.order("created_at", { ascending: false });

  const paginatedStaff = await queryPaginatedTable<Staff, "staff">({
    name: "staff",
    page,
    limit,
    query,
  });

  return paginatedStaff;
}

export async function fetchStaffRolesDropdown(
  client: SupabaseClient<Database>,
): Promise<StaffRolesDropdown[]> {
  const { data, error } = await client
    .from("staff_roles")
    .select("name, display_name");

  if (error) {
    console.error("Error fetching staff roles:", error.message);
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function fetchStaffDetails(
  client: SupabaseClient<Database>,
): Promise<SBStaff | null> {
  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user) return null;

  const { data: profile, error } = await client
    .from("staff")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("Error fetching staff profile:", error);
    return null;
  }

  return profile;
}
