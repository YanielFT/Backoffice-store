import { PenSquare, Trash2 } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Typography from "@/components/ui/typography";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import noProfilePicture from "public/assets/no-profile-picture.jpg";

import { TableSwitch } from "@/components/shared/table/TableSwitch";
import { ImagePlaceholder } from "@/components/shared/ImagePlaceholder";
import { TooltipWrapper } from "@/components/shared/table/TableActionTooltip";
import { SheetTooltip } from "@/components/shared/table/TableActionTooltip";
import { TableActionAlertDialog } from "@/components/shared/table/TableActionAlertDialog";
import StaffFormSheet from "../form/StaffFormSheet";
import { StaffBadgeVariants } from "@/constants/badge";
import { SkeletonColumn } from "@/types/skeleton";
import { Staff } from "@/services/staff/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";

import { editStaff } from "@/actions/staff/editStaff";
import { deleteStaff } from "@/actions/staff/deleteStaff";
import { updateStaffStatus } from "@/actions/staff/toggleStaffStatus";
import { HasPermission, IsSelf } from "@/hooks/use-authorization";
import { useQueryClient } from "@tanstack/react-query";

const handleDemoDelete = () => {
  toast.error("Sorry, this feature is not allowed in demo mode", {
    position: "top-center",
  });
};

export const getColumns = ({
  hasPermission,
  isSelf,
}: {
  hasPermission: HasPermission;
  isSelf: IsSelf;
}) => {
  const queryClient = useQueryClient();
  const columns: ColumnDef<Staff>[] = [
    {
      header: "Nombre",
      cell: ({ row }) => (
        <div className="flex gap-2 items-center">
          <ImagePlaceholder
            src={row.original.image_url || noProfilePicture}
            alt={row.original.name}
            width={32}
            height={32}
            className="size-8 rounded-full"
          />

          <Typography className="capitalize block truncate">
            {row.original.name}
          </Typography>
        </div>
      ),
    },
    {
      header: "Correo",
      cell: ({ row }) => (
        <Typography className="block max-w-52 truncate">
          {row.original.email}
        </Typography>
      ),
    },
    {
      header: () => <span className="block text-center">Telefóno</span>,
      id: "phone",
      cell: ({ row }) => (
        <Typography className="block text-center">
          {row.original.phone || "—"}
        </Typography>
      ),
    },
    {
      header: "Fecha de ingreso",
      cell: ({ row }) =>
        row.original.created_at
          ? format(new Date(row.original.created_at), "PP", { locale: es })
          : "—",
    },
    {
      header: "Rol",
      cell: ({ row }) => (
        <Typography className="capitalize font-medium">
          {row.original.staff_user_roles?.map((sur) => sur.staff_roles?.display_name).join(", ")}
        </Typography>
      ),
    },
    {
      header: "Estado",
      cell: ({ row }) => {
        const status = row.original.status.toLowerCase() as "pending" | "active" | "disabled";

        if (!hasPermission("staff", "canEdit")) {
          return (
            <Badge
              variant={StaffBadgeVariants[status]}
              className="shrink-0 text-xs capitalize"
            >
              {status}
            </Badge>
          );
        }

        return (
          <Select
            defaultValue={status}
            onValueChange={async (newStatus: "pending" | "active" | "disabled") => {
              if (newStatus === status) return;
              const res = await updateStaffStatus(row.original.id, newStatus);
              queryClient.invalidateQueries({ queryKey: ["staff"] });
              if ("dbError" in res) {
                toast.error(res.dbError);
              } else {
                toast.success(`Estado de "${row.original.name}" cambiado a ${newStatus}`);
              }
            }}
          >
            <SelectTrigger className="h-8 w-[110px] text-xs capitalize">
              <SelectValue placeholder={status} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pendiente</SelectItem>
              <SelectItem value="active">Activo</SelectItem>
              <SelectItem value="disabled">Desactivado</SelectItem>
            </SelectContent>
          </Select>
        );
      },
    },
  ];


  if (hasPermission("staff", "canEdit") || hasPermission("staff", "canDelete")) {
    columns.splice(7, 0, {
      header: () => <span className="block text-center">Acciones</span>,
      id: "actions",
      cell: ({ row }) => {
        return (
          <div className="flex items-center justify-center gap-1">
            {hasPermission("staff", "canEdit") && (
              <StaffFormSheet
                key={row.original.id}
                title="Modificar cuenta de personal"
                description="Modifica la información personal del personal"
                submitButtonText="Modificar personal"
                actionVerb="Modificar"
                initialData={{
                  name: row.original.name,
                  phone: row.original.phone ?? "",
                  image: row.original.image_url ?? undefined,
                  status: (row.original.status.toLowerCase() as "pending" | "active" | "disabled") || "pending",
                  roles: row.original.staff_user_roles
                    ?.map((sur) => sur.staff_roles?.name)
                    .filter((n): n is string => Boolean(n)) ?? [],
                }}
                action={(formData) => editStaff(row.original.id, formData)}
                previewImage={row.original.image_url ?? undefined}
                staffEmail={row.original.email}
              >
                <SheetTooltip
                  buttonClassName={
                    !hasPermission("staff", "canEdit") ? "ml-5" : undefined
                  }
                  content="Editar cuenta"
                >
                  <PenSquare className="size-5" />
                </SheetTooltip>
              </StaffFormSheet>
            )}

            {hasPermission("staff", "canDelete") && (
              <TableActionAlertDialog
                title={`Delete ${row.original.name}?`}
                description="This action cannot be undone. This will permanently delete the staff and associated data from the database."
                tooltipContent="Delete Staff"
                actionButtonText="Delete Staff"
                toastSuccessMessage={`Staff "${row.original.name}" deleted successfully!`}
                queryKey="staff"
                action={() => deleteStaff(row.original.id)}
              >
                <Trash2 className="size-5" />
              </TableActionAlertDialog>
            )}
          </div>
        );
      },
    });

    return columns;
  }

  return columns;
};

export const skeletonColumns: SkeletonColumn[] = [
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
    header: "Correo",
    cell: <Skeleton className="w-32 h-8" />,
  },
  {
    header: "Telefóno",
    cell: <Skeleton className="w-20 h-10" />,
  },
  {
    header: "Fecha de ingreso",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "Rol",
    cell: <Skeleton className="w-20 h-8" />,
  },
  {
    header: "Estado",
    cell: <Skeleton className="w-24 h-8" />,
  },
  {
    header: "Acciones",
    cell: <Skeleton className="w-20 h-8" />,
  },
];
