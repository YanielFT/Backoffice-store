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

export default function useCategoryParamsHandler() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchParam = searchParams.get("search") ?? "";
  const publishedParam = searchParams.get("published") ?? "";

  const [searchValue, setSearchValue] = useState(searchParam);
  const [published, setPublished] = useState(publishedParam || "all");

  const [activeFilters, setActiveFilters] = useState<ActiveFilters[]>([]);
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
    setPublished(publishedParam || "all");
  }, [searchParam, publishedParam]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    debouncedSearch(value);
  };

  const handlePublishedChange = (selectedPublished: string) => {
    console.log(selectedPublished);

    setPublished(selectedPublished);
    updateParams({
      published: selectedPublished === "all" ? null : selectedPublished,
      page: 1,
    });
  };

  const handleRemoveSearch = useCallback(() => {
    setSearchValue("");
    updateParams({ search: null, page: 1 });
  }, [updateParams]);

  const handleRemoveRole = useCallback(() => {
    setPublished("all");
    updateParams({ role: null, page: 1 });
  }, [updateParams]);

  const handleReset = () => {
    setPublished("all");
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

    if (publishedParam && publishedParam !== "all") {
      const publishedLabel = publishedParam === "true" ? "Sí" : "No";

      filters.push({
        id: "published",
        label: `Publicado: ${publishedLabel}`,
        onRemove: handleRemoveRole,
      });
    }

    setActiveFilters(filters);
  }, [searchParam, publishedParam, handleRemoveSearch, handleRemoveRole]);

  return {
    searchValue,
    published,
    activeFilters,
    handleSearchChange,
    handlePublishedChange,
    handleReset,
  };
}
