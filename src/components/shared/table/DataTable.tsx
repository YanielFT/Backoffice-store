"use client";

import { Table as TableType, flexRender } from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import Typography from "@/components/ui/typography";
import { Pagination as PaginationType } from "@/types/pagination";
import { useUpdateQueryString } from "@/hooks/use-update-query-string";
import { getPaginationButtons } from "@/helpers/getPaginationButtons";
import { cn } from "@/lib/utils";

interface DataTableProps<TData> {
  table: TableType<TData>;
  pagination: PaginationType;
}

export default function DataTable<TData>({
  table,
  pagination,
}: DataTableProps<TData>) {
  const updateQueryString = useUpdateQueryString({ scroll: false });
  const paginationButtons = getPaginationButtons({
    totalPages: pagination?.pages ?? 0,
    currentPage: pagination?.current ?? 1,
  });

  const handlePaginationButton = (page: number) => {
    updateQueryString("page", page.toString());
  };

  const handlePaginationPrev = () => {
    if (pagination.prev) {
      updateQueryString("page", pagination.prev.toString());
    }
  };

  const handlePaginationNext = () => {
    if (pagination.next) {
      updateQueryString("page", pagination.next.toString());
    }
  };

  return (
    <div className="rounded-md border overflow-hidden">
      {/* data table */}
      <Table>
        <TableHeader className="bg-popover">
          {table?.getHeaderGroups?.()?.map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => {
                const meta = header.column.columnDef.meta as any
                return (
                  <TableHead
                    key={header.id}
                    className={cn(
                      "uppercase whitespace-nowrap",
                      meta?.className,
                      meta?.headerClassName
                    )}
                    style={{
                      width: header.getSize(),
                    }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>

        <TableBody>
          {table?.getRowModel?.()?.rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                className="hover:bg-transparent"
              >
                {row.getVisibleCells().map((cell) => {
                  const meta = cell.column.columnDef.meta as
                    | { className?: string; cellClassName?: string }
                    | undefined;
                  return (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        "whitespace-nowrap",
                        meta?.className,
                        meta?.cellClassName
                      )}
                      style={{
                        width: cell.column.getSize(),
                      }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={table?.options?.columns?.length ?? 1}
                className="h-32 text-center"
              >
                No hay resultado.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {/* pagination */}
      {pagination?.items > 0 && (
        <div className="flex-1 flex flex-col md:flex-row items-center justify-between gap-3.5 p-4 bg-popover text-muted-foreground">
          <Typography className="text-sm shrink-0 font-medium">
            Mostrando{" "}
            {Math.max((pagination.current - 1) * pagination.limit + 1, 1)} de{" "}
            {Math.min(pagination.current * pagination.limit, pagination.items)}{" "}
            de {pagination.items}
          </Typography>

          <Pagination>
            <PaginationContent className="flex-1 justify-center items-center sm:justify-end ">
              <PaginationItem>
                <PaginationPrevious
                  size="sm"
                  onClick={pagination.prev ? handlePaginationPrev : undefined}
                  aria-disabled={!pagination.prev}
                  className={!pagination.prev ? "pointer-events-none opacity-50" : ""}
                  text="Anterior"
                />
              </PaginationItem>

              {paginationButtons.map((page, index) => (
                <PaginationItem key={`page-${index}`}>
                  {page === "..." ? (
                    <PaginationEllipsis />
                  ) : (
                    <PaginationLink
                      size="sm"
                      onClick={() => handlePaginationButton(page)}
                      isActive={page === pagination.current}

                    >
                      {page}
                    </PaginationLink>
                  )}
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  size="sm"
                  onClick={pagination.next ? handlePaginationNext : undefined}
                  aria-disabled={!pagination.next}
                  text="Siguiente"
                  className={!pagination.next ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
