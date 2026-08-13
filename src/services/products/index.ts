import { SupabaseClient } from "@supabase/supabase-js";

import { Database } from "@/types/supabase";
import { queryPaginatedTable } from "@/helpers/queryPaginatedTable";
import {
  Product,
  FetchProductsParams,
  FetchProductsResponse,
  ProductDetails,
} from "./types";

export async function fetchProducts(
  client: SupabaseClient<Database>,
  {
    page = 1,
    limit = 10,
    search,
    category,
    status,
    published,
    sort,
  }: FetchProductsParams,
): Promise<FetchProductsResponse> {
  const selectQuery = `
    *,
    categories!inner (
      name,
      slug
    )
  `;

  let query = client.from("products").select(selectQuery, { count: "exact" });

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }

  if (category) {
    query = query.eq("categories.slug", category);
  }

  if (status) {
    if (status === "selling") {
      query = query.gt("stock", 0);
    } else if (status === "out-of-stock") {
      query = query.eq("stock", 0);
    }
  }

  if (published !== undefined) {
    query = query.eq("published", published);
  }

  if (sort) {
    // Column-level sort (from table header clicks) takes precedence
    const COLUMN_SORT_MAP: Record<string, string> = {
      name: "name",
      categories: "categories(name)",
      cost_price: "cost_price",
      selling_price: "selling_price",
      stock: "stock",
    };

    const lastUnderscore = sort.lastIndexOf("_");
    const field = sort.slice(0, lastUnderscore);
    const dir = sort.slice(lastUnderscore + 1);
    const dbField = COLUMN_SORT_MAP[field];
    if (dbField && (dir === "asc" || dir === "desc")) {
      query = query.order(dbField, { ascending: dir === "asc" });
    } else {
      query = query.order("created_at", { ascending: false });
    }
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const paginatedProducts = await queryPaginatedTable<Product, "products">({
    name: "products",
    page,
    limit,
    query,
  });

  return paginatedProducts;
}

export async function fetchProductDetails(
  client: SupabaseClient<Database>,
  { slug }: { slug: string },
) {
  const selectQuery = `
    id,
    name,
    description,
    cost_price,
    selling_price,
    stock,
    min_stock_threshold,
    category_id,
    image_url,
    slug,
    sku,
    categories(name)
  `;
  console.log(slug);

  const { data, error } = await client
    .from("products")
    .select(selectQuery)
    .eq("slug", slug)
    .single();

  if (error) {
    console.error(error.message);
    throw new Error(`Failed to fetch product details: ${error.message}`);
  }

  if (!data) {
    console.error("Failed to fetch product details");
    throw new Error("Failed to fetch product details");
  }

  return {
    product: data as ProductDetails,
  };
}
