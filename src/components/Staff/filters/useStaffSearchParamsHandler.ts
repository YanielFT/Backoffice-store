"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { StaffRolesDropdown } from "@/services/staff/types";

type ParamValue = string | number | boolean | null | undefined;

export interface ActiveFilters {
  id: string;
  label: string;
  onRemove: () => void;
}

export default function useStaffSearchParamsHandler() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchParam = searchParams.get("search") ?? "";
  const roleParam = searchParams.get("role") ?? "";

  const [searchValue, setSearchValue] = useState(searchParam);
  const [role, setRole] = useState(roleParam || "all");

  const [activeFilters, setActiveFilters] = useState<ActiveFilters[]>([]);
  const [staffRoles, setStaffRoles] = useState<
    StaffRolesDropdown[] | undefined
  >([]);

  const updateParams = useCallback(
    (params: Record<string, ParamValue>) => {
      const newParams = new URLSearchParams(searchParams.toString());

      Object.entries(params).forEach(([key, value]) => {
        if (value == null || value === "" || value === "all") {
          newParams.delete(key);
        } else {
          newParams.set(key, String(value));
        }
      });

      router.replace(`${pathname}?${newParams.toString()}`, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const debouncedSearch = useDebouncedCallback((value: string) => {
    updateParams({
      search: value || null,
      page: 1,
    });
  }, 300);

  useEffect(() => {
    setSearchValue(searchParam);
    setRole(roleParam || "all");
  }, [searchParam, roleParam]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    debouncedSearch(value);
  };

  const handleRoleChange = (selectedRole: string) => {
    setRole(selectedRole);
    updateParams({
      role: selectedRole === "all" ? null : selectedRole,
      page: 1,
    });
  };

  const handleRemoveSearch = useCallback(() => {
    setSearchValue("");
    updateParams({ search: null, page: 1 });
  }, [updateParams]);

  const handleRemoveRole = useCallback(() => {
    setRole("all");
    updateParams({ role: null, page: 1 });
  }, [updateParams]);

  const handleReset = () => {
    setRole("all");
    setSearchValue("");
    router.replace(pathname, { scroll: false });
  };

  useEffect(() => {
    const filters: ActiveFilters[] = [];

    if (searchParam) {
      filters.push({
        id: "search",
        label: `Nombre: "${searchParam}"`,
        onRemove: handleRemoveSearch,
      });
    }

    if (roleParam && roleParam !== "all") {
      const matchedRole = staffRoles?.find((r) => r.name === roleParam);
      const roleDisplayName = matchedRole
        ? matchedRole.display_name
        : roleParam;
      filters.push({
        id: "role",
        label: `Rol: ${roleDisplayName}`,
        onRemove: handleRemoveRole,
      });
    }

    setActiveFilters(filters);
  }, [
    searchParam,
    roleParam,
    staffRoles,
    handleRemoveSearch,
    handleRemoveRole,
  ]);

  return {
    searchValue,
    role,
    activeFilters,
    handleSearchChange,
    handleRoleChange,
    handleReset,
    setStaffRoles,
  };
}
