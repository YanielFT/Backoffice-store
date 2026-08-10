"use client";

import { useSearchParams } from "next/navigation";
import { useQuery, keepPreviousData } from "@tanstack/react-query";

import StaffTable from "./Table";
import { getColumns, skeletonColumns } from "./columns";
import TableError from "@/components/shared/table/TableError";
import TableSkeleton from "@/components/shared/table/TableSkeleton";

import { getSearchParams } from "@/helpers/getSearchParams";
import { fetchStaff } from "@/services/staff";
import { createBrowserClient } from "@/lib/supabase/client";
import { useAuthorization } from "@/hooks/use-authorization";
import Typography from "@/components/ui/typography";

export default function AllStaff() {
  const { hasPermission, isSelf } = useAuthorization();
  const columns = getColumns({ hasPermission, isSelf });
  const { page, limit, search, role } = getSearchParams(useSearchParams());

  const {
    data: staff,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["staff", page, limit, search, role],
    queryFn: () =>
      fetchStaff(createBrowserClient(), { page, limit, search, role }),
    placeholderData: keepPreviousData,
  });

  console.log(staff);


  if (isLoading)
    return <TableSkeleton perPage={limit ?? 15} columns={skeletonColumns} />;

  if (isError)
    return (
      <TableError
        errorMessage="Algo fue mal al intentar obtener el personal."
        refetch={refetch}
      />
    );

  if (!staff?.data) {
    return <div className="flex-1 flex flex-col justify-center items-center min-h-60"> <Typography>No hay datos</Typography></div>
  }

  return (
    <StaffTable
      columns={columns!}
      data={staff.data}
      pagination={staff.pagination}
    />
  );
}
