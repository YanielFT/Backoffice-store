import { Metadata } from "next";

import PageTitle from "@/components/shared/PageTitle";
import Categories from "@/components/Category";


export const metadata: Metadata = {
  title: "Categories",
};

export default async function CategoriesPage() {
  return (
    <section>
      <PageTitle>Categorías</PageTitle>

      <Categories />
    </section>
  );
}
