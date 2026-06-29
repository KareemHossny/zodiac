"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { createClient } from '@/lib/supabase/browser';
import type { Order } from '@/data/orders';

export interface AdminProduct {
  id: string;
  name: string;
  price: number;
  category: 'shirts' | 'sweatshirts' | 'jeans' | 'sweatpants';
  images: string[];
  description: string;
  sizeStocks: { size: string; stock: number }[];
  sizes: string[];
  isNew: boolean;
  isTrending: boolean;
  collection: string;
}

export interface AdminOrder extends Order {
  dbId: string;
}

export interface ShippingRate {
  id: string;
  name: string;
  priceEgp: number;
  isActive: boolean;
  sortOrder: number;
}

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  price_egp: number;
  category: AdminProduct['category'];
  description: string;
  is_new: boolean;
  is_trending: boolean;
  collections: { id: string; name: string } | null;
  product_images: { url: string; sort_order: number | null }[];
  product_sizes: { size: string; stock: number; sort_order: number | null }[];
};

type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_city: string;
  total_egp: number;
  status: Order['status'];
  placed_at: string;
  payment_method: string;
  order_items: { product_name: string; quantity: number; unit_price_egp: number }[];
};

type ShippingRateRow = {
  id: string;
  name: string;
  price_egp: number;
  is_active: boolean;
  sort_order: number;
};

interface AdminDataContextType {
  adminProducts: AdminProduct[];
  adminOrders: AdminOrder[];
  shippingRates: ShippingRate[];
  addProduct: (p: Omit<AdminProduct, 'id'>) => Promise<void>;
  updateProduct: (id: string, changes: Partial<AdminProduct>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  updateShippingRate: (id: string, changes: Partial<Pick<ShippingRate, 'priceEgp' | 'isActive'>>) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
}

const AdminDataContext = createContext<AdminDataContextType | undefined>(undefined);

function bySort<T extends { sort_order: number | null }>(a: T, b: T) {
  return (a.sort_order ?? 0) - (b.sort_order ?? 0);
}

function throwSupabaseError(error: { message?: string } | null) {
  if (error) throw new Error(error.message ?? 'Supabase request failed.');
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `product-${Date.now()}`;
}

function mapProduct(row: ProductRow): AdminProduct {
  return {
    id: row.id,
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
    collection: row.collections?.name ?? '',
  };
}

function mapOrder(row: OrderRow): AdminOrder {
  return {
    dbId: row.id,
    id: row.order_number,
    customer: row.customer_name,
    email: row.customer_email,
    phone: row.customer_phone,
    city: row.shipping_city,
    items: (row.order_items ?? []).map((item) => ({
      name: item.product_name,
      qty: item.quantity,
      price: item.unit_price_egp,
    })),
    total: row.total_egp,
    status: row.status,
    date: row.placed_at.slice(0, 10),
    paymentMethod: row.payment_method,
  };
}

function mapShippingRate(row: ShippingRateRow): ShippingRate {
  return {
    id: row.id,
    name: row.name,
    priceEgp: row.price_egp,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}

async function ensureCollection(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const supabase = createClient();
  const slug = slugify(trimmed);

  const { data: existing } = await supabase
    .from('collections')
    .select('id')
    .eq('slug', slug)
    .maybeSingle();

  if (existing?.id) return String(existing.id);

  const { data, error } = await supabase
    .from('collections')
    .insert({ name: trimmed, slug })
    .select('id')
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Failed to create collection.');
  return String(data.id);
}

async function replaceProductChildren(productId: string, product: Partial<AdminProduct>) {
  const supabase = createClient();

  if (product.images) {
    await supabase.from('product_images').delete().eq('product_id', productId);
    if (product.images.length > 0) {
      const { error } = await supabase.from('product_images').insert(
        product.images.map((url, sort_order) => ({ product_id: productId, url, sort_order })),
      );
      throwSupabaseError(error);
    }
  }

  if (product.sizes) {
    await supabase.from('product_sizes').delete().eq('product_id', productId);
    if (product.sizes.length > 0) {
      const sizeStocks = product.sizeStocks ?? product.sizes.map((size) => ({ size, stock: 0 }));
      const { error } = await supabase.from('product_sizes').insert(
        sizeStocks.map((item, sort_order) => ({
          product_id: productId,
          size: item.size,
          stock: item.stock,
          sort_order,
        })),
      );
      throwSupabaseError(error);
    }
  }
}

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [adminProducts, setAdminProducts] = useState<AdminProduct[]>([]);
  const [adminOrders, setAdminOrders] = useState<AdminOrder[]>([]);
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);

  const loadProducts = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('products')
      .select(`
        id,
        name,
        slug,
        price_egp,
        category,
        description,
        is_new,
        is_trending,
        collections(id,name),
        product_images(url, sort_order),
        product_sizes(size, stock, sort_order)
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (!error) setAdminProducts(((data ?? []) as unknown as ProductRow[]).map(mapProduct));
  }, []);

  const loadOrders = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id,
        order_number,
        customer_name,
        customer_email,
        customer_phone,
        shipping_city,
        total_egp,
        status,
        placed_at,
        payment_method,
        order_items(product_name, quantity, unit_price_egp)
      `)
      .order('placed_at', { ascending: false });

    if (!error) setAdminOrders(((data ?? []) as unknown as OrderRow[]).map(mapOrder));
  }, []);

  const loadShippingRates = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('shipping_governorates')
      .select('id,name,price_egp,is_active,sort_order')
      .order('sort_order', { ascending: true });

    if (!error) setShippingRates(((data ?? []) as unknown as ShippingRateRow[]).map(mapShippingRate));
  }, []);

  const refresh = useCallback(async () => {
    await Promise.all([loadProducts(), loadOrders(), loadShippingRates()]);
  }, [loadOrders, loadProducts, loadShippingRates]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addProduct = async (p: Omit<AdminProduct, 'id'>) => {
    const supabase = createClient();
    const collectionId = await ensureCollection(p.collection);
    const { data, error } = await supabase
      .from('products')
      .insert({
        name: p.name,
        slug: `${slugify(p.name)}-${Date.now().toString(36)}`,
        price_egp: p.price,
        category: p.category,
        description: p.description,
        is_new: p.isNew,
        is_trending: p.isTrending,
        collection_id: collectionId,
      })
      .select('id')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Failed to create product.');
    await replaceProductChildren(String(data.id), p);
    await loadProducts();
  };

  const updateProduct = async (id: string, changes: Partial<AdminProduct>) => {
    const supabase = createClient();
    const collectionId = changes.collection === undefined ? undefined : await ensureCollection(changes.collection);
    const update: Record<string, string | number | boolean | null> = {};

    if (changes.name !== undefined) update.name = changes.name;
    if (changes.name !== undefined) update.slug = `${slugify(changes.name)}-${id.slice(0, 8)}`;
    if (changes.price !== undefined) update.price_egp = changes.price;
    if (changes.category !== undefined) update.category = changes.category;
    if (changes.description !== undefined) update.description = changes.description;
    if (changes.isNew !== undefined) update.is_new = changes.isNew;
    if (changes.isTrending !== undefined) update.is_trending = changes.isTrending;
    if (collectionId !== undefined) update.collection_id = collectionId;

    if (Object.keys(update).length > 0) {
      const { error } = await supabase.from('products').update(update).eq('id', id);
      throwSupabaseError(error);
    }

    await replaceProductChildren(id, changes);
    await loadProducts();
  };

  const deleteProduct = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('products').update({ is_active: false }).eq('id', id);
    throwSupabaseError(error);
    await loadProducts();
  };

  const updateShippingRate = async (id: string, changes: Partial<Pick<ShippingRate, 'priceEgp' | 'isActive'>>) => {
    const supabase = createClient();
    const update: Record<string, number | boolean> = {};

    if (changes.priceEgp !== undefined) update.price_egp = changes.priceEgp;
    if (changes.isActive !== undefined) update.is_active = changes.isActive;

    const { error } = await supabase.from('shipping_governorates').update(update).eq('id', id);
    throwSupabaseError(error);
    await loadShippingRates();
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    const order = adminOrders.find((item) => item.id === orderId);
    if (!order) return;

    const supabase = createClient();
    const { error } = await supabase.rpc('set_order_status', {
      p_order_id: order.dbId,
      p_status: status,
    });

    throwSupabaseError(error);
    await refresh();
  };

  return (
    <AdminDataContext.Provider value={{ adminProducts, adminOrders, shippingRates, addProduct, updateProduct, deleteProduct, updateShippingRate, updateOrderStatus }}>
      {children}
    </AdminDataContext.Provider>
  );
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error('useAdminData must be inside AdminDataProvider');
  return ctx;
}
