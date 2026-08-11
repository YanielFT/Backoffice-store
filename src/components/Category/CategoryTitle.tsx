"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SheetTrigger } from "@/components/ui/sheet";
import CategoryFormSheet from "./form/CategoryFormSheet";
import { addCategory } from "@/actions/categories/addCategory";
import { useAuthorization } from "@/hooks/use-authorization";
import PageTitle from "../shared/PageTitle";

export default function CategoryTitle() {
  const { hasPermission } = useAuthorization();

  return (
    <div className="mb-5 flex items-center justify-between">
      <PageTitle className="mb-0">Categorías</PageTitle>
      <div className="flex flex-col  sm:justify-end sm:items-end gap-4">
        {(hasPermission("categories", "canDelete") ||
          hasPermission("categories", "canCreate")) && (
            <div className="flex flex-col sm:flex-row gap-4 sm:justify-end sm:items-end">
              {hasPermission("categories", "canCreate") && (
                <CategoryFormSheet
                  title="Agregar catergoría"
                  description="Agregar categoría con su necesaria información"
                  submitButtonText="Agregar categoría"
                  actionVerb="Agregar"
                  action={addCategory}
                >
                  <SheetTrigger asChild>
                    <Button
                      variant="default"
                      size="lg"
                      className="sm:grow xl:grow-0"
                    >
                      <Plus className="mr-2 size-4" /> Agregar categoría
                    </Button>
                  </SheetTrigger>
                </CategoryFormSheet>
              )}
            </div>
          )}
      </div>
    </div>
  );
}
