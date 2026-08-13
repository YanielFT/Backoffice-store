"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { createBrowserClient } from "@/lib/supabase/client";
import { fetchCategoriesDropdown } from "@/services/categories";
import useProductsParamsHandler, { ActiveFilters } from "./filters/useProductsParamsHandler";
import FormSelect from '../shared/form/FormSelect';
import { AnimatePresence, motion } from 'motion/react';
import { Trash2, X } from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { RowSelectionProps } from "@/types/data-table";
import AnimatedCollapse from "../shared/AnimatedCollapse";
import { useAuthorization } from "@/hooks/use-authorization";
import { ActionAlertDialog } from "../shared/ActionAlertDialog";
import { deleteProduct } from "@/actions/products/deleteProduct";
import { deleteProducts } from "@/actions/products/deleteProducts";

export default function ProductFilters({
  rowSelection,
  setRowSelection,
}: RowSelectionProps) {
  const { hasPermission } = useAuthorization();

  const {
    data: categories,
    isLoading,
    isError,
    isSuccess
  } = useQuery({
    queryKey: ["categories", "dropdown"],
    queryFn: () => fetchCategoriesDropdown(createBrowserClient()),
    staleTime: 5 * 60 * 1000,
  });

  const { searchValue,
    category,
    activeFilters,
    handleSearchChange,
    handleCategoryChange,
    setProductsCategory,
    handleReset } = useProductsParamsHandler();

  useEffect(() => {
    if (isSuccess)
      setProductsCategory(categories)
  }, [categories])


  return (
    <Card className="mb-5 space-y-4">
      <div
        className="flex flex-col md:flex-row gap-4 lg:gap-6"
      >
        <Input
          type="search"
          placeholder="Buscar por nombre"
          className="h-12 md:w-[30rem]"
          value={searchValue}
          onChange={handleSearchChange}
        />


        <FormSelect
          value={category}
          onValueChange={handleCategoryChange}
          placeholder="Categorías"
          isLoading={isLoading}
          isError={isError}
          errorMessage="Error al cargar las categrías"
          options={[
            { label: "Categorías", value: "all" },
            ...(categories?.map((roleItem) => ({
              label: roleItem.name,
              value: roleItem.slug,
            })) || []),
          ]}
        />

      </div>

      <AnimatePresence initial={false}>
        {activeFilters.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t flex flex-wrap items-center gap-2">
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
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatedCollapse className="flex-1 flex sm:flex-row" isVisible={Object.keys(rowSelection).length > 0} >
        {hasPermission("categories", "canDelete") && (
          <ActionAlertDialog
            title={`Eliminar ${Object.keys(rowSelection).length} productos?`}
            description="Esta acción no se puede deshacer. Esto eliminará permanentemente los productos y los datos asociados de la base de datos."
            actionButtonText="Eliminar productos"
            toastSuccessMessage="Productos eliminados satisfactoriamente"
            queryKey="categories"
            action={() => deleteProducts(Object.keys(rowSelection))}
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
              Eliminar
            </Button>
          </ActionAlertDialog>
        )}
      </AnimatedCollapse>

    </Card>
  );
}
