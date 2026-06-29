"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Product } from '../data/products';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  size: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity: number, size: string) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const CART_SESSION_KEY = 'zodiac_guest_id';

function getAvailableStock(product: Product, size: string) {
  return product.sizeStocks?.find((item) => item.size === size)?.stock ?? 0;
}

function canUseLocalStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function getCartStorageKey() {
  if (!canUseLocalStorage()) return 'zodiac_cart_server';

  let guestId = localStorage.getItem(CART_SESSION_KEY);
  if (!guestId) {
    guestId = crypto.randomUUID();
    localStorage.setItem(CART_SESSION_KEY, guestId);
  }

  return `zodiac_cart_${guestId}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    if (!canUseLocalStorage()) return;
    try {
      const saved = localStorage.getItem(getCartStorageKey());
      if (saved) setItems(JSON.parse(saved) as CartItem[]);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    if (!canUseLocalStorage()) return;
    localStorage.setItem(getCartStorageKey(), JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product, quantity: number, size: string) => {
    const availableStock = getAvailableStock(product, size);
    if (availableStock < 1) return;

    const id = `${product.id}-${size}`;
    setItems(current => {
      const existing = current.find(item => item.id === id);
      if (existing) {
        const nextQuantity = Math.min(existing.quantity + quantity, availableStock);
        return current.map(item =>
          item.id === id ? { ...item, quantity: nextQuantity } : item
        );
      }
      return [...current, { id, product, quantity: Math.min(quantity, availableStock), size }];
    });
  };

  const removeFromCart = (id: string) => {
    setItems(current => current.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) return;
    setItems(current =>
      current.map(item => {
        if (item.id !== id) return item;
        const availableStock = getAvailableStock(item.product, item.size);
        return { ...item, quantity: Math.min(quantity, Math.max(availableStock, 1)) };
      })
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const cartTotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const cartCount = items.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
