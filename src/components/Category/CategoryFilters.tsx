"use client";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import useCategoryParamsHandler, { ActiveFilters } from "./filters/useCategoryParamsHandler";
import { Trash2, X } from "lucide-react";
import { FormSelect } from "@/components/shared/form";
import { Badge } from "@/components/ui/badge";
import AnimatedCollapse from "@/components/shared/AnimatedCollapse";
import { RowSelectionProps } from "@/types/data-table";
import { ActionAlertDialog } from "../shared/ActionAlertDialog";
import { deleteCategories } from "@/actions/categories/deleteCategories";
import { useAuthorization } from "@/hooks/use-authorization";

export default function CategoryFilters({
  rowSelection,
  setRowSelection,
}: RowSelectionProps) {

  const { searchValue,
    handleReset,
    handleSearchChange,
    handlePublishedChange,
    published, activeFilters } = useCategoryParamsHandler()

  const { hasPermission } = useAuthorization();

  return (
    <Card className="mb-5 space-y-4">
      <div className="flex flex-col md:flex-row sm:justify-between gap-4 lg:gap-6">
        <div className="flex-1">
          <div className="flex flex-col md:flex-row gap-4 lg:gap-6">
            <Input
              type="text"
              placeholder="Buscar por nombre o descripción"
              className="h-12 w-full max-w-82"
              value={searchValue}
              onChange={handleSearchChange}
            />

            <FormSelect
              value={published}
              onValueChange={handlePublishedChange}
              options={[
                { label: "Estado", value: "all" },
                { label: "Publicado", value: "true" },
                { label: "No publicado", value: "false" },
              ]}
              placeholder="Estado"
            />
          </div>
        </div>

      </div>

      <AnimatedCollapse isVisible={activeFilters.length > 0}>
        <div className="pt-4 border-t flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground mr-2">
            Filtros aplicados:
          </span>
          {activeFilters.map((filter: ActiveFilters) => (
            <Badge
              key={filter.id}
              variant="secondary"
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium capitalize"
            >
              <span>{filter.label}</span>
              <button
                type="button"
                onClick={filter.onRemove}
                className="ml-1 rounded-full p-0.5 hover:bg-muted-foreground/20 focus:outline-none transition-colors"
                aria-label={`Quitar filtro ${filter.id}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </Badge>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-xs h-7 px-2 text-muted-foreground hover:text-foreground"
          >
            Limpiar todo
          </Button>
        </div>
      </AnimatedCollapse>

      <AnimatedCollapse className="flex-1 flex sm:flex-row" isVisible={Object.keys(rowSelection).length > 0} >
        {hasPermission("categories", "canDelete") && (
          <ActionAlertDialog
            title={`Eliminar ${Object.keys(rowSelection).length} categorías?`}
            description="Esta acción no se puede deshacer. Esto eliminará permanentemente las categorías y los datos asociados de la base de datos."
            actionButtonText="Eliminar categorías"
            toastSuccessMessage="Categorías eliminadas satisfactoriamente"
            queryKey="categories"
            action={() => deleteCategories(Object.keys(rowSelection))}
            onSuccess={() => setRowSelection({})}
          >
            <Button
              variant="destructive"
              size="lg"
              type="button"
              disabled={!Boolean(Object.keys(rowSelection).length)}
              className="sm:flex-grow xl:flex-grow-0 transition-opacity duration-300"
            >
              <Trash2 className="mr-2 size-4" />
              Delete
            </Button>
          </ActionAlertDialog>
        )}
      </AnimatedCollapse>
    </Card>
  );
}
