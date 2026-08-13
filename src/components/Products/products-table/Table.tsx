"use client";

import {
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { useSearchParams } from "next/navigation";
import { useMemo, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";

import DataTable from "@/components/shared/table/DataTable";
import { DataTableWithRowSelectionProps } from "@/types/data-table";
import { Product } from "@/services/products/types";

import { useTableSorting } from "@/hooks/use-table-sorting";

export default function ProductsTable({
  data,
  columns,
  pagination,
  rowSelection,
  setRowSelection,
}: DataTableWithRowSelectionProps<Product>) {
  const { sorting, onSortingChange } = useTableSorting();

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualSorting: true,
    getRowId: (row) => row.id,
    state: {
      rowSelection,
      sorting,
    },
    onRowSelectionChange: (updater) => {
      const newSelectionState =
        typeof updater === "function" ? updater(rowSelection) : updater;
      setRowSelection(newSelectionState);
    },
    onSortingChange,
  });

  return <DataTable table={table} pagination={pagination} />;
}
