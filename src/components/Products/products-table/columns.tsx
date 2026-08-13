import Link from "next/link";
import { ZoomIn, PenSquare, Trash2, MoreHorizontal, MoreVertical, EyeIcon } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { SortableColumnHeader } from "@/components/shared/table/SortableColumnHeader";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import Typography from "@/components/ui/typography";
import { Skeleton } from "@/components/ui/skeleton";
import { formatAmount } from "@/helpers/formatAmount";

import { TableSwitch } from "@/components/shared/table/TableSwitch";
import { ImagePlaceholder } from "@/components/shared/ImagePlaceholder";
import { SheetTooltip } from "@/components/shared/table/TableActionTooltip";
import { TableActionAlertDialog } from "@/components/shared/table/TableActionAlertDialog";
import ProductFormSheet from "../form/ProductFormSheet";
import { ProductBadgeVariants } from "@/constants/badge";
import { Product } from "@/services/products/types";
import { SkeletonColumn } from "@/types/skeleton";

import { editProduct } from "@/actions/products/editProduct";
import { deleteProduct } from "@/actions/products/deleteProduct";
import { toggleProductPublishedStatus } from "@/actions/products/toggleProductStatus";
import { HasPermission } from "@/hooks/use-authorization";
import { ActionsMenu } from "@/components/shared/actions/ActionsMenu";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

export const getColumns = ({
  hasPermission,
}: {
  hasPermission: HasPermission;
}) => {
  const columns: ColumnDef<Product>[] = [
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => (
        <SortableColumnHeader column={column} label="Nombre" />
      ),
      cell: ({ row }) => (
        <div className="flex gap-2 items-center">
          <HoverCard>
            <HoverCardTrigger asChild>
              <div className="cursor-pointer">
                <ImagePlaceholder
                  src={row.original.image_url}
                  alt={row.original.name}
                  width={96}
                  height={96}
                  containerClassName="size-16"
                  skeletonClassName="size-16 rounded-md"
                  className="size-16 rounded-md object-cover"
                />
              </div>
            </HoverCardTrigger>
            <HoverCardContent side="right" className="w-auto p-2">
              <div className="flex flex-col items-center gap-2">
                <ImagePlaceholder
                  src={row.original.image_url}
                  alt={row.original.name}
                  width={400}
                  height={400}
                  containerClassName="size-64"
                  skeletonClassName="size-64"
                  className="size-64 object-contain"
                />
                <span className="text-xs font-medium text-muted-foreground">
                  {row.original.name}
                </span>
              </div>
            </HoverCardContent>
          </HoverCard>

          <Typography className="capitalize block truncate">
            {row.original.name}
          </Typography>
        </div>
      ),
    },
    {
      id: "categories",
      accessorKey: "categories",
      header: ({ column }) => (
        <SortableColumnHeader column={column} label="Categoría" />
      ),
      cell: ({ row }) => (
        <Typography
          className={cn(
            "block max-w-52 truncate",
            !row.original.categories?.name && "pl-8"
          )}
        >
          {row.original.categories?.name || "—"}
        </Typography>
      ),
    },
    // {
    //   id: "cost_price",
    //   accessorKey: "cost_price",
    //   header: ({ column }) => (
    //     <SortableColumnHeader column={column} label="Precio de costo" />
    //   ),
    //   cell: ({ row }) => {
    //     return formatAmount(row.original.cost_price);
    //   },
    // },
    {
      id: "selling_price",
      accessorKey: "selling_price",
      header: ({ column }) => (
        <SortableColumnHeader column={column} label="Precio de venta" />
      ),
      cell: ({ row }) => {
        return formatAmount(row.original.selling_price);
      },
    },
    {
      id: "stock",
      accessorKey: "stock",
      header: ({ column }) => (
        <SortableColumnHeader column={column} label="Stock" />
      ),
      cell: ({ row }) => row.original.stock,
    },
    {
      header: "Estado",
      cell: ({ row }) => {
        const stock = row.original.stock;
        const minStockThreshold = row.original.min_stock_threshold;
        const status = stock > minStockThreshold ? "selling" : stock === 0 ? "out-of-stock" : "low-stock";

        return (
          <Badge
            variant={ProductBadgeVariants[status]}
            className="shrink-0 text-xs capitalize"
          >
            {status === "selling" ? "En stock" : status === "out-of-stock" ? "Fuera de stock" : "Bajo stock"}
          </Badge>
        );
      },
    },
  ];

  if (hasPermission("products", "canTogglePublished")) {
    columns.splice(7, 0, {
      header: "Publicado",
      cell: ({ row }) => (
        <div className="pl-5">
          <TableSwitch
            checked={row.original.published}
            toastSuccessMessage="Product status updated successfully."
            queryKey="products"
            onCheckedChange={() =>
              toggleProductPublishedStatus(
                row.original.id,
                row.original.published
              )
            }
          />
        </div>
      ),
    });
  }

  if (
    hasPermission("products", "canDelete") ||
    hasPermission("products", "canEdit")
  ) {
    columns.splice(0, 0, {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
    });

    columns.splice(9, 0, {
      header: "Acciones",
      cell: ({ row }) => {
        const [isDialogOpen, setIsDialogOpen] = useState(false);
        const [isDeleteOpen, setIsDeleteOpen] = useState(false);
        const router = useRouter();
        const MENU = [
          {
            label: "Detalles",
            action: () => {
              router.push(`/products/${row.original.slug}`)
            },
            icon: <EyeIcon className="size-5" />
          },
          hasPermission("products", "canEdit") && {
            label: "Editar",
            action: () => {
              setIsDialogOpen(true);
            },
            icon: <PenSquare className="size-5" />,
          },
          hasPermission("products", "canDelete") && {
            label: "Eliminar",
            action: () => {
              setIsDeleteOpen(true);
            },
            icon: <Trash2 className="size-5" />,
          },

        ].filter((item) => item !== false);

        return (
          <>
            <ActionsMenu menuItems={MENU} />
            <ProductFormSheet
              key={row.original.id}
              title="Update Products"
              description="Update necessary product information here"
              submitButtonText="Update Product"
              actionVerb="updated"
              initialData={{
                name: row.original.name,
                description: row.original.description ?? "",
                image: row.original.image_url,
                sku: row.original.sku,
                category: row.original.category_id,
                costPrice: row.original.cost_price,
                salesPrice: row.original.selling_price,
                stock: row.original.stock,
                minStockThreshold: row.original.min_stock_threshold,
                slug: row.original.slug,
              }}
              action={(formData) => editProduct(row.original.id, formData)}
              previewImage={row.original.image_url}
              openSheet={isDialogOpen}
              setOpenSheet={setIsDialogOpen}
            />
            <TableActionAlertDialog
              title={`Eliminar ${row.original.name}?`}
              description="Esta acción no se puede deshacer. Esto eliminará permanentemente el producto y sus datos asociados de la base de datos."
              tooltipContent="Eliminar Producto"
              actionButtonText="Eliminar Producto"
              toastSuccessMessage={`El producto "${row.original.name}" se eliminó correctamente.`}
              queryKey="products"
              action={() => deleteProduct(row.original.id)}
              openDialog={isDeleteOpen}
              setOpenDialog={setIsDeleteOpen}
            />
          </>
        )
      },
    });
  }

  return columns;
};

export const skeletonColumns: SkeletonColumn[] = [
  {
    header: <Checkbox disabled checked={false} />,
    cell: <Skeleton className="size-4 rounded-sm" />,
  },
  {
    header: "Nombre",
    cell: (
      <div className="flex gap-2 items-center">
        <Skeleton className="size-8 rounded-full" />

        <Skeleton className="w-28 h-8" />
      </div>
    ),
  },
  {
    header: "Categoría",
    cell: <Skeleton className="w-32 h-8" />,
  },
  {
    header: "Precio",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "stock",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "Estado",
    cell: <Skeleton className="w-24 h-8" />,
  },
  {
    header: "Publicado",
    cell: <Skeleton className="w-16 h-10" />,
  },
  {
    header: "Acciones",
    cell: <Skeleton className="w-20 h-8" />,
  },
];
