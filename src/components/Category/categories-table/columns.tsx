import { PenSquare, Trash2 } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import Typography from "@/components/ui/typography";

import { TableSwitch } from "@/components/shared/table/TableSwitch";
import { ImagePlaceholder } from "@/components/shared/ImagePlaceholder";
import { SheetTooltip } from "@/components/shared/table/TableActionTooltip";
import { TableActionAlertDialog } from "@/components/shared/table/TableActionAlertDialog";
import CategoryFormSheet from "../form/CategoryFormSheet";
import { Category } from "@/services/categories/types";
import { SkeletonColumn } from "@/types/skeleton";

import { editCategory } from "@/actions/categories/editCategory";
import { deleteCategory } from "@/actions/categories/deleteCategory";
import { toggleCategoryPublishedStatus } from "@/actions/categories/toggleCategoryStatus";
import { HasPermission } from "@/hooks/use-authorization";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

export const getColumns = ({
  hasPermission,
}: {
  hasPermission: HasPermission;
}) => {
  const columns: ColumnDef<Category>[] = [];

  if (
    hasPermission("categories", "canDelete") ||
    hasPermission("categories", "canEdit")
  ) {
    columns.push({
      id: "select",
      size: 50,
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
  }

  columns.push(
    {
      header: "foto",
      size: 100,
      meta: { className: "w-px text-center" },
      cell: ({ row }) => (
        <div className="flex justify-center">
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
                  width={256}
                  height={256}
                  containerClassName="size-64"
                  skeletonClassName="size-64 rounded-md"
                  className="size-64 rounded-md object-cover"
                />
                <span className="text-xs font-medium text-muted-foreground">
                  {row.original.name}
                </span>
              </div>
            </HoverCardContent>
          </HoverCard>
        </div>
      ),
    },
    {
      header: "nombre",
      size: 300,
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.name}
        </span>
      ),
    }
  );

  if (hasPermission("categories", "canTogglePublished")) {
    columns.push({
      meta: { className: "w-px text-center" },
      id: "published",
      header: "publicado",
      size: 20,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <TableSwitch
            checked={row.original.published}
            toastSuccessMessage="Category status updated successfully."
            queryKey="categories"
            onCheckedChange={() =>
              toggleCategoryPublishedStatus(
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
    hasPermission("categories", "canDelete") ||
    hasPermission("categories", "canEdit")
  ) {
    columns.push({
      header: "acciones",
      id: "actions",
      size: 20,
      meta: { className: "w-px text-center" },
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-center gap-1">
            {hasPermission("categories", "canEdit") && (
              <CategoryFormSheet
                key={row.original.id}
                title="Update Category"
                description="Update necessary category information here"
                submitButtonText="Update Category"
                actionVerb="updated"
                initialData={{
                  name: row.original.name,
                  description: row.original.description ?? "",
                  image: row.original.image_url,
                  slug: row.original.slug,
                }}
                action={(formData) => editCategory(row.original.id, formData)}
                previewImage={row.original.image_url}
              >
                <SheetTooltip content="Edit Category">
                  <PenSquare className="size-5" />
                </SheetTooltip>
              </CategoryFormSheet>
            )}

            {hasPermission("categories", "canDelete") && (
              <TableActionAlertDialog
                title={`Delete ${row.original.name}?`}
                description="This action cannot be undone. This will permanently delete the category and its associated data from the database."
                tooltipContent="Delete Category"
                actionButtonText="Delete Category"
                toastSuccessMessage={`Category "${row.original.name}" deleted successfully!`}
                queryKey="categories"
                action={() => deleteCategory(row.original.id)}
              >
                <Trash2 className="size-5" />
              </TableActionAlertDialog>
            )}
          </div>
        );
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
    header: "foto",
    cell: <Skeleton className="size-16 rounded-md" />,
  },
  {
    header: "nombre",
    cell: <Skeleton className="w-80 h-8" />,
  },
  // {
  //   header: "description",
  //   cell: <Skeleton className="w-[32rem] h-8" />,
  // },
  {
    header: "publicado",
    cell: <Skeleton className="w-16 h-10" />,
  },
  {
    header: "acciones",
    cell: <Skeleton className="w-20 h-8" />,
  },
];
