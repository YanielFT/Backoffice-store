"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import FetchDropdownContainer from "@/components/shared/FetchDropdownContainer";

import { createBrowserClient } from "@/lib/supabase/client";
import { fetchStaffRolesDropdown } from "@/services/staff";
import useStaffSearchParamsHandler, { ActiveFilters } from "./filters/useStaffSearchParamsHandler";
import { useEffect } from "react";

export default function StaffFilters() {
  const {
    data: staffRoles,
    isLoading,
    isError,
    isSuccess
  } = useQuery({
    queryKey: ["staff_roles"],
    queryFn: () => fetchStaffRolesDropdown(createBrowserClient()),
    staleTime: 5 * 60 * 1000,
  });

  const {
    searchValue,
    role,
    activeFilters,
    handleSearchChange,
    handleRoleChange,
    handleReset,
    setStaffRoles
  } = useStaffSearchParamsHandler();

  useEffect(() => {
    if (isSuccess)
      setStaffRoles(staffRoles)
  }, [staffRoles])


  return (
    <Card className="mb-5">
      <div className="flex flex-col md:flex-row sm:justify-between gap-4 lg:gap-6">
        <div className="flex-1">
          <div className="flex flex-col md:flex-row gap-4 lg:gap-6">
            <Input
              type="search"
              placeholder="Buscar por nombre, correo electrónico o número"
              className="h-12 md:w-[30rem]"
              value={searchValue}
              onChange={handleSearchChange}
            />

            <Select value={role} onValueChange={handleRoleChange}>
              <SelectTrigger className="md:basis-1/3 capitalize h-12">
                <SelectValue placeholder="Rol" />
              </SelectTrigger>

              <SelectContent>
                <FetchDropdownContainer
                  isLoading={isLoading}
                  isError={isError}
                  errorMessage="Error al cargar los roles"
                >
                  <SelectItem key="all" value="all">
                    Todos los roles
                  </SelectItem>

                  {!isLoading &&
                    !isError &&
                    staffRoles &&
                    staffRoles.map((roleItem) => (
                      <SelectItem
                        key={roleItem.name}
                        value={roleItem.name}
                        className="capitalize"
                      >
                        {roleItem.display_name}
                      </SelectItem>
                    ))}
                </FetchDropdownContainer>
              </SelectContent>
            </Select>
          </div>
        </div>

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
    </Card>
  );
}
