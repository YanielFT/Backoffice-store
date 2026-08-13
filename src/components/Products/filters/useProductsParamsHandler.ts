"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { StaffRolesDropdown } from "@/services/staff/types";
import { CategoryDropdown } from "@/services/categories/types";

type ParamValue = string | number | boolean | null | undefined;

export interface ActiveFilters {
  id: string;
  label: string;
  onRemove: () => void;
}

export default function useProductsParamsHandler() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchParam = searchParams.get("search") ?? "";
  const categoryParam = searchParams.get("category") ?? "";

  const [searchValue, setSearchValue] = useState(searchParam);
  const [category, setCategory] = useState(categoryParam || "all");

  const [activeFilters, setActiveFilters] = useState<ActiveFilters[]>([]);

  const [productsCategory, setProductsCategory] = useState<
    CategoryDropdown[] | undefined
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
    setCategory(categoryParam || "all");
  }, [searchParam, categoryParam]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    debouncedSearch(value);
  };

  const handleCategoryChange = (selectedCategory: string) => {
    setCategory(selectedCategory);
    updateParams({
      category: selectedCategory === "all" ? null : selectedCategory,
      page: 1,
    });
  };

  const handleRemoveSearch = useCallback(() => {
    setSearchValue("");
    updateParams({ search: null, page: 1 });
  }, [updateParams]);

  const handleRemoveCategory = useCallback(() => {
    setCategory("all");
    updateParams({ category: null, page: 1 });
  }, [updateParams]);

  const handleReset = () => {
    setCategory("all");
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

    if (categoryParam && categoryParam !== "all") {
      const matchedRole = productsCategory?.find(
        (r) => r.name === categoryParam,
      );
      const categoryDisplayName = matchedRole
        ? matchedRole.name
        : categoryParam;

      filters.push({
        id: "category",
        label: `Categoría: ${categoryDisplayName}`,
        onRemove: handleRemoveCategory,
      });
    }

    setActiveFilters(filters);
  }, [searchParam, categoryParam, handleRemoveSearch, handleRemoveCategory]);

  return {
    searchValue,
    category,
    activeFilters,
    handleSearchChange,
    handleCategoryChange,
    setProductsCategory,
    handleReset,
  };
}
