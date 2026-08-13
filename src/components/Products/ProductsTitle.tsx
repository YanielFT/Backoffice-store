"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SheetTrigger } from "@/components/ui/sheet";
import { useAuthorization } from "@/hooks/use-authorization";
import PageTitle from "../shared/PageTitle";
import { addProduct } from "@/actions/products/addProduct";
import ProductFormSheet from "./form/ProductFormSheet";

export default function ProductsTitle() {
  const { hasPermission } = useAuthorization();

  return (
    <div className="mb-5 flex items-center justify-between">
      <PageTitle className="mb-0">Productos</PageTitle>
      <div className="flex flex-col  sm:justify-end sm:items-end gap-4">
        {(hasPermission("products", "canDelete") ||
          hasPermission("products", "canCreate")) && (
            <div className="flex flex-col sm:flex-row gap-4 sm:justify-end sm:items-end">
              {hasPermission("products", "canCreate") && (
                <ProductFormSheet
                  title="Agregar Producto"
                  description="Agregar producto con su necesaria información"
                  submitButtonText="Agregar Producto"
                  actionVerb="Agregar"
                  action={addProduct}
                >
                  <SheetTrigger asChild>
                    <Button
                      variant="default"
                      size="lg"
                      className="sm:grow xl:grow-0"
                    >
                      <Plus className="mr-2 size-4" /> Agregar Producto
                    </Button>
                  </SheetTrigger>
                </ProductFormSheet>
              )}
            </div>
          )}
      </div>
    </div>
  );
}
