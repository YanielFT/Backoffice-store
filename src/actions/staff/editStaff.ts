"use server";

import { revalidatePath } from "next/cache";

import { createServerActionClient } from "@/lib/supabase/server-action";
import { staffFormSchema } from "@/components/Staff/form/schema";
import { formatValidationErrors } from "@/helpers/formatValidationErrors";
import { StaffServerActionResponse } from "@/types/server-action";

export async function editStaff(
  staffId: string,
  formData: FormData,
): Promise<StaffServerActionResponse> {
  const supabase = await createServerActionClient();

  const rawRoles = formData.getAll("roles");
  const rolesArray =
    rawRoles.length === 1 &&
    typeof rawRoles[0] === "string" &&
    rawRoles[0].includes(",")
      ? rawRoles[0].split(",")
      : rawRoles;

  const rawImage = formData.get("image");
  const imageValue =
    rawImage instanceof File && rawImage.size === 0 ? undefined : rawImage;

  const parsedData = staffFormSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    image: imageValue,
    status: formData.get("status"),
    roles: rolesArray,
  });

  if (!parsedData.success) {
    return {
      validationErrors: formatValidationErrors(
        parsedData.error.flatten().fieldErrors,
      ),
    };
  }

  const { image, ...staffData } = parsedData.data;

  let imageUrl: string | undefined;

  if (image instanceof File && image.size > 0) {
    const { data: oldStaffData, error: fetchError } = await supabase
      .from("staff")
      .select("email, image_url")
      .eq("id", staffId)
      .single();

    if (fetchError) {
      console.error("Failed to fetch old staff data:", fetchError);
      return { dbError: "Could not find the staff to update." };
    }

    const oldImageUrl = oldStaffData.image_url;

    const fileExt = image.name.split(".").pop();
    const fileName = `staff/${oldStaffData.email}-${Date.now()}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("assets")
      .upload(fileName, image);

    if (uploadError) {
      console.error("Image upload failed:", uploadError);
      return { validationErrors: { image: "Failed to upload image" } };
    }

    const { data: publicUrlData } = supabase.storage
      .from("assets")
      .getPublicUrl(uploadData.path);

    imageUrl = publicUrlData.publicUrl;

    if (oldImageUrl) {
      const oldImageFileName = `staff/${oldImageUrl.split("/").pop()}`;

      if (oldImageFileName) {
        await supabase.storage.from("assets").remove([oldImageFileName]);
      }
    }
  }

  const { data: updatedStaff, error: dbError } = await supabase
    .from("staff")
    .update({
      name: staffData.name,
      phone: staffData.phone,
      status: staffData.status as "pending" | "active" | "disabled",
      ...(imageUrl && { image_url: imageUrl }),
    })
    .eq("id", staffId)
    .select()
    .single();

  if (dbError) {
    console.error("Database update failed:", dbError);
    return { dbError: "Something went wrong. Please try again later." };
  }

  if (staffData.roles && staffData.roles.length > 0) {
    const { data: roleRecords } = await supabase
      .from("staff_roles")
      .select("id, name")
      .in("name", staffData.roles as ("super_admin" | "admin" | "cashier")[]);

    if (roleRecords) {
      const targetRoleIds = roleRecords.map((r) => r.id);

      // Fetch current roles for this staff_id
      const { data: currentStaffRoles } = await supabase
        .from("staff_user_roles")
        .select("role_id")
        .eq("staff_id", staffId);

      const currentRoleIds = currentStaffRoles
        ? currentStaffRoles.map((r) => r.role_id)
        : [];

      // Determine roles to insert and roles to delete
      const roleIdsToInsert = targetRoleIds.filter(
        (id) => !currentRoleIds.includes(id),
      );
      const roleIdsToDelete = currentRoleIds.filter(
        (id) => !targetRoleIds.includes(id),
      );

      // 1. Insert new roles first to preserve active session permissions
      if (roleIdsToInsert.length > 0) {
        const newRoles = roleIdsToInsert.map((roleId) => ({
          staff_id: staffId,
          role_id: roleId,
        }));

        const { error: insertErr } = await supabase
          .from("staff_user_roles")
          .insert(newRoles);

        if (insertErr) {
          console.error("Error inserting new roles:", insertErr);
        }
      }

      // 2. Delete removed roles second
      if (roleIdsToDelete.length > 0) {
        const { error: deleteErr } = await supabase
          .from("staff_user_roles")
          .delete()
          .eq("staff_id", staffId)
          .in("role_id", roleIdsToDelete);

        if (deleteErr) {
          console.error("Error deleting removed roles:", deleteErr);
        }
      }
    }
  }

  revalidatePath("/staff");

  return { success: true, staff: updatedStaff };
}
