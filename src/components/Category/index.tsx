"use client";

import { useState } from "react";

import AllCategories from "./categories-table";
import CategoryActions from "./CategoryActions";
import CategoryFilters from "./CategoryFilters";

export default function Categories() {
  const [rowSelection, setRowSelection] = useState({});

  return (
    <>
      <CategoryActions
        rowSelection={rowSelection}
        setRowSelection={setRowSelection}
      />
      <CategoryFilters />
      <AllCategories
        rowSelection={rowSelection}
        setRowSelection={setRowSelection}
      />
    </>
  );
}
