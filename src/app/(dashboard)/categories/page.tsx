import { Metadata } from "next";

import Categories from "@/components/Category";


export const metadata: Metadata = {
  title: "Categories",
};

export default async function CategoriesPage() {
  return (
    <section>
      <Categories />
    </section>
  );
}
