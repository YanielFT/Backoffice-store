import { Metadata } from "next";

import PageTitle from "@/components/shared/PageTitle";
import StaffFilters from "@/components/Staff/StaffFilters";
import AllStaff from "@/components/Staff/staff-table";

export const metadata: Metadata = {
  title: "Staff",
};

export default async function StaffPage() {
  return (
    <section>
      <PageTitle>Todo el personal</PageTitle>

      <StaffFilters />
      <AllStaff />
    </section>
  );
}
