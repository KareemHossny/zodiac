"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/browser";
import type { Product } from "@/data/products";

type CatalogRow = {
  id: string;
  legacy_id: string | null;
  slug: string;
  name: string;
  price_egp: number;
  category: Product["category"];
  description: string;
  is_new: boolean;
  is_trending: boolean;
  collections: { name: string } | null;
  product_images: { url: string; sort_order: number | null }[];
  product_sizes: { size: string; stock: number; sort_order: number | null }[];
};

const EMPTY_PRODUCTS: Product[] = [];

function bySort<T extends { sort_order: number | null }>(a: T, b: T) {
  return (a.sort_order ?? 0) - (b.sort_order ?? 0);
}

export function mapCatalogProduct(row: CatalogRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    price: row.price_egp,
    category: row.category,
    images: [...(row.product_images ?? [])].sort(bySort).map((image) => image.url),
    description: row.description,
    sizeStocks: [...(row.product_sizes ?? [])].sort(bySort).map((size) => ({
      size: size.size,
      stock: size.stock,
    })),
    sizes: [...(row.product_sizes ?? [])].sort(bySort).map((size) => size.size),
    isNew: row.is_new,
    isTrending: row.is_trending,
    collection: row.collections?.name ?? undefined,
  };
}

export async function fetchProducts() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      legacy_id,
      slug,
      name,
      price_egp,
      category,
      description,
      is_new,
      is_trending,
      collections(name),
      product_images(url, sort_order),
      product_sizes(size, stock, sort_order)
    `)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as CatalogRow[]).map(mapCatalogProduct);
}

export function useProducts() {
  const query = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  return {
    products: query.data ?? EMPTY_PRODUCTS,
    isLoading: query.isLoading,
    error: query.error,
  };
}
