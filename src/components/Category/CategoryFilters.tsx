"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import useCategoryParamsHandler, { ActiveFilters } from "./filters/useCategoryParamsHandler";
import { X } from "lucide-react";
import { FormSelect } from "@/components/shared/form";
import { Badge } from "@/components/ui/badge";
import AnimatedCollapse from "@/components/shared/AnimatedCollapse";

export default function CategoryFilters() {

  const { searchValue,
    handleReset,
    handleSearchChange,
    handlePublishedChange,
    published, activeFilters } = useCategoryParamsHandler()



  return (
    <Card className="mb-5">
      <div className="flex flex-col md:flex-row sm:justify-between gap-4 lg:gap-6">
        <div className="flex-1">
          <div className="flex flex-col md:flex-row gap-4 lg:gap-6">
            <Input
              type="text"
              placeholder="Buscar por nombre, correo electrónico o número"
              className="h-12 md:w-[30rem]"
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
      </AnimatedCollapse>
    </Card>
  );
}
