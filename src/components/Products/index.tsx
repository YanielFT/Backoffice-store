"use client";

import { useState } from "react";


import ProductFilters from "./ProductFilters";
import AllProducts from "./products-table";
import ProductsTitle from "./ProductsTitle";

export default function Products() {
  const [rowSelection, setRowSelection] = useState({});

  return (
    <>
      <ProductsTitle />
      <ProductFilters rowSelection={rowSelection}
        setRowSelection={setRowSelection} />
      <AllProducts
        rowSelection={rowSelection}
        setRowSelection={setRowSelection}
      />
    </>
  );
}
