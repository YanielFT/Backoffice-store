"use client";

import { useRef, LegacyRef, useState, useTransition, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FieldErrors, SubmitHandler, SubmitErrorHandler } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import { Form } from "@/components/ui/form";

import {
  FormSheetContent,
  FormSheetBody,
  FormSheetHeader,
  FormSheetFooter,
} from "@/components/shared/form/FormSheet";
import {
  FormTextInput,
  FormCategoryInput,
  FormImageInput,
  FormPriceInput,
  FormSlugInput,
  FormTextarea,
} from "@/components/shared/form";
import { FormSubmitButton } from "@/components/shared/form/FormSubmitButton";

import { productFormSchema, ProductFormInput, ProductFormData } from "./schema";
import { objectToFormData } from "@/helpers/objectToFormData";
import { ProductServerActionResponse } from "@/types/server-action";

type BaseProductFormProps = {
  title: string;
  description: string;
  submitButtonText: string;
  actionVerb: string;
  children?: React.ReactNode;
  openSheet?: boolean;
  setOpenSheet?: (_: boolean) => void;
  action: (formData: FormData) => Promise<ProductServerActionResponse>;
};

type AddProductFormProps = BaseProductFormProps & {
  initialData?: never;
  previewImage?: never;
};

type EditProductFormProps = BaseProductFormProps & {
  initialData: Partial<ProductFormData>;
  previewImage: string;
};

type ProductFormProps = AddProductFormProps | EditProductFormProps;

export default function ProductFormSheet({
  openSheet = false,
  title,
  description,
  submitButtonText,
  actionVerb,
  initialData,
  previewImage,
  children,
  action,
  setOpenSheet
}: ProductFormProps) {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [container, setContainer] = useState(null);
  const imageDropzoneRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setIsSheetOpen(openSheet)
  }, [openSheet])

  const form = useForm<ProductFormInput, any, ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      description: "",
      image: undefined,
      sku: "",
      category: "",
      costPrice: 0,
      salesPrice: 0,
      stock: 0,
      minStockThreshold: 0,
      slug: "",
      ...initialData,
    },
  });

  useEffect(() => {
    form.reset(initialData);
  }, [form, initialData]);

  const onSubmit = (data: ProductFormData) => {
    const formData = objectToFormData(data);

    startTransition(async () => {
      const result = await action(formData);

      if ("validationErrors" in result) {
        Object.keys(result.validationErrors).forEach((key) => {
          form.setError(key as keyof ProductFormData, {
            message: result.validationErrors![key],
          });
        });

        form.setFocus(
          Object.keys(result.validationErrors)[0] as keyof ProductFormData
        );
      } else if ("dbError" in result) {
        toast.error(result.dbError);
      } else {
        form.reset();
        toast.success(
          `Producto "${result.product.name}" ${actionVerb} exitosamente!`,
          { position: "top-center" }
        );
        queryClient.invalidateQueries({ queryKey: ["products"] });
        setIsSheetOpen(false);
        setOpenSheet?.(false);
      }
    });
  };

  const onInvalid = (errors: FieldErrors<ProductFormInput>) => {
    if (errors.image) {
      imageDropzoneRef.current?.focus();
    } else if (errors.category) {
      categoryRef.current?.focus();
    }
  };

  const handleSheetOpenChange = (open: boolean) => {
    setIsSheetOpen(open);
    setOpenSheet?.(open);
  }

  return (
    <Sheet open={isSheetOpen} onOpenChange={handleSheetOpenChange}>
      {children}

      <SheetContent className="w-[90%] max-w-5xl">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit, onInvalid)}
            className="size-full"
          >
            <FormSheetContent>
              <FormSheetHeader>
                <div className="flex flex-col">
                  <SheetTitle>{title}</SheetTitle>
                  <SheetDescription>{description}</SheetDescription>
                </div>
              </FormSheetHeader>

              <FormSheetBody>
                <div
                  className="space-y-6"
                  ref={setContainer as any}
                >
                  <FormTextInput
                    control={form.control}
                    name="name"
                    label="Nombre"
                    placeholder="Nombre del producto"
                  />

                  <FormTextarea
                    control={form.control}
                    name="description"
                    label="Descripción"
                    placeholder="Descripción del producto"
                  />

                  <FormImageInput
                    control={form.control}
                    name="image"
                    label="Foto"
                    previewImage={previewImage}
                    ref={imageDropzoneRef}
                  />

                  <FormTextInput
                    control={form.control}
                    name="sku"
                    label="SKU"
                    placeholder="SKU del producto"
                  />

                  <FormCategoryInput
                    control={form.control}
                    name="category"
                    label="Categoría"
                    container={container || undefined}
                    ref={categoryRef}
                  />

                  <FormPriceInput
                    control={form.control}
                    name="costPrice"
                    label="Costo"
                    placeholder="Precio original"
                  />

                  <FormPriceInput
                    control={form.control}
                    name="salesPrice"
                    label="Precio de la venta"
                    placeholder="Precio de la venta"
                  />

                  <FormTextInput
                    control={form.control}
                    name="stock"
                    label="Cantidad de productos"
                    placeholder="Canntidad de productos"
                    type="number"
                  />

                  <FormTextInput
                    control={form.control}
                    name="minStockThreshold"
                    label="Cantidad segura"
                    placeholder="Cantidad mínima de stock"
                    type="number"
                  />

                  <FormSlugInput
                    form={form}
                    control={form.control}
                    name="slug"
                    label="Slug del producto"
                    placeholder="Slug del producto"
                    generateSlugFrom="name"
                  />
                </div>
              </FormSheetBody>

              <FormSheetFooter>
                <FormSubmitButton isPending={isPending}>
                  {submitButtonText}
                </FormSubmitButton>
              </FormSheetFooter>
            </FormSheetContent>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
