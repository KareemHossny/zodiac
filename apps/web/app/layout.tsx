import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { QueryProvider } from "@/lib/query/query-provider";
import { CartProvider } from "@/context/CartContext";

export const metadata: Metadata = {
  title: "Zodiac Men's Wear",
  description: "Luxury Egyptian men's fashion ecommerce.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <CartProvider>{children}</CartProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
