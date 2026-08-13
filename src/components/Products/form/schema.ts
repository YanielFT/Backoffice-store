import * as z from "zod";

const MAX_FILE_SIZE_MB = 3;
const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const fileSchema = z
  .instanceof(File, {
    message: "La imagen del producto es obligatoria",
  })
  .refine(
    (file) => file.size <= MAX_FILE_SIZE,
    `El tamaño de la imagen debe ser menor de ${MAX_FILE_SIZE_MB} MB`,
  )
  .refine(
    (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
    "Solo se admiten imágenes en formato .jpg, .jpeg, .png o .webp",
  );

export const productFormSchema = z
  .object({
    name: z
      .string()
      .min(1, {
        message: "El nombre del producto es obligatorio",
      })
      .max(100, "El nombre del producto debe tener 100 caracteres o menos"),

    description: z
      .string()
      .min(1, {
        message: "La descripción del producto es obligatoria",
      })
      .max(
        1000,
        "La descripción del producto debe tener 1000 caracteres o menos",
      ),

    image: z.union([fileSchema, z.string().url()]),

    sku: z
      .string()
      .min(1, {
        message: "El SKU es obligatorio",
      })
      .max(30, "El SKU debe tener 30 caracteres o menos")
      .regex(/^[A-Z0-9-]+$/, {
        message:
          "El SKU debe contener letras mayúsculas, números y puede incluir guiones",
      }),

    category: z.string().min(1, {
      message: "La categoría es obligatoria",
    }),

    costPrice: z.coerce
      .number({
        error: "El precio de costo debe ser un número",
      })
      .positive({
        message: "El precio de costo debe ser mayor que cero",
      }),

    salesPrice: z.coerce
      .number({
        error: "El precio de venta debe ser un número",
      })
      .positive({
        message: "El precio de venta debe ser mayor que cero",
      }),

    stock: z.coerce
      .number({
        error: "El inventario debe ser un número",
      })
      .int({
        message: "El inventario debe ser un número entero",
      })
      .min(0, {
        message: "El inventario no puede ser negativo",
      }),

    minStockThreshold: z.coerce
      .number({
        error: "El stock mínimo debe ser un número",
      })
      .int({
        message: "El stock mínimo debe ser un número entero",
      })
      .min(0, {
        message: "El stock mínimo no puede ser negativo",
      }),

    slug: z
      .string()
      .min(1, {
        message: "El slug del producto es obligatorio",
      })
      .max(100, "El slug del producto debe tener 100 caracteres o menos")
      .regex(/^[a-z0-9-]+$/, {
        message:
          "El slug debe estar en minúsculas, contener letras, números y utilizar guiones",
      }),
  })
  .superRefine((data, ctx) => {
    if (data.salesPrice <= data.costPrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El precio de venta debe ser mayor que el precio de costo",
        path: ["salesPrice"],
      });
    }

    if (data.minStockThreshold > data.stock) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "El stock mínimo no puede ser mayor que la cantidad total en inventario",
        path: ["minStockThreshold"],
      });
    }
  });

export type ProductFormInput = z.input<typeof productFormSchema>;

export type ProductFormData = z.output<typeof productFormSchema>;
