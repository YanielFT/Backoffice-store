"use client";

import { useState } from "react";

import AllCategories from "./categories-table";
import CategoryTitle from "./CategoryTitle";
import CategoryFilters from "./CategoryFilters";

export default function Categories() {
  const [rowSelection, setRowSelection] = useState({});

  return (
    <>
      <CategoryTitle />
      <CategoryFilters rowSelection={rowSelection}
        setRowSelection={setRowSelection} />
      <AllCategories
        rowSelection={rowSelection}
        setRowSelection={setRowSelection}
      />
    </>
  );
}
