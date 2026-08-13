"use client";

import { Column } from "@tanstack/react-table";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SortableColumnHeaderProps<TData> {
  column: Column<TData, unknown>;
  label: string;
  className?: string;
}

export function SortableColumnHeader<TData>({
  column,
  label,
  className,
}: SortableColumnHeaderProps<TData>) {
  const sorted = column.getIsSorted();

  return (
    <Button
      variant="ghost"
      size="sm"
      type="button"
      onClick={() => column.toggleSorting(sorted === "asc")}
      className={cn(
        "group flex items-center gap-1.5 uppercase text-xs font-medium tracking-wide",
        "hover:text-foreground transition-colors duration-150",
        sorted ? "text-foreground" : "text-muted-foreground",
        className
      )}
    >
      <span className="font-medium text-muted-foreground ">{label}</span>
      <span
        className={cn(
          "flex items-center transition-all duration-200",
          sorted ? "opacity-100" : "opacity-0 group-hover:opacity-60"
        )}
      >
        {sorted === "asc" ? (
          <ArrowUp className="size-3.5" />
        ) : sorted === "desc" ? (
          <ArrowDown className="size-3.5" />
        ) : (
          <ArrowUpDown className="size-3.5" />
        )}
      </span>
    </Button>
  );
}
