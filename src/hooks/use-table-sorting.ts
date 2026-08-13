import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SortingState } from "@tanstack/react-table";

export function useTableSorting() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const sorting = useMemo(() => {
    const sortParam = searchParams.get("sort");
    if (!sortParam) return [];
    const lastUnderscore = sortParam.lastIndexOf("_");
    if (lastUnderscore === -1) return [];
    const field = sortParam.slice(0, lastUnderscore);
    const dir = sortParam.slice(lastUnderscore + 1);
    if (dir !== "asc" && dir !== "desc") return [];
    return [{ id: field, desc: dir === "desc" }];
  }, [searchParams]);

  const onSortingChange = useCallback(
    (updater: SortingState | ((prev: SortingState) => SortingState)) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      const params = new URLSearchParams(searchParams.toString());

      if (next.length > 0) {
        const { id, desc } = next[0];
        params.set("sort", `${id}_${desc ? "desc" : "asc"}`);
      } else {
        params.delete("sort");
      }

      // Reset to page 1 when sorting changes
      params.set("page", "1");
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [sorting, searchParams, pathname, router]
  );

  return { sorting, onSortingChange };
}
