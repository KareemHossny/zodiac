export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Enums: {
      product_category: "shirts" | "sweatshirts" | "jeans" | "sweatpants";
      order_status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
      user_role: "customer" | "admin";
    };
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          phone: string | null;
          role: Database["public"]["Enums"]["user_role"];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          phone?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
        };
        Update: {
          email?: string;
          full_name?: string | null;
          phone?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
        };
      };
      products: {
        Row: {
          id: string;
          legacy_id: string | null;
          name: string;
          slug: string;
          price_egp: number;
          category: Database["public"]["Enums"]["product_category"];
          description: string;
          is_new: boolean;
          is_trending: boolean;
          is_active: boolean;
          collection_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["products"]["Row"]> & {
          name: string;
          slug: string;
          price_egp: number;
          category: Database["public"]["Enums"]["product_category"];
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Row"]>;
      };
      collections: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      product_images: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      product_sizes: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      shipping_governorates: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      orders: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      order_items: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      audit_events: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
    };
    Functions: {
      set_order_status: {
        Args: {
          p_order_id: string;
          p_status: Database["public"]["Enums"]["order_status"];
        };
        Returns: Database["public"]["Tables"]["orders"]["Row"];
      };
    };
  };
};
