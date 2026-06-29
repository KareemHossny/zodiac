import { z } from "zod";
import { EGYPT_GOVERNORATES } from "@/data/egypt-governorates";

export const checkoutItemSchema = z.object({
  productId: z.string().uuid(),
  size: z.string().min(1),
  quantity: z.number().int().positive().max(99),
});

export const checkoutSchema = z.object({
  customer: z.object({
    fullName: z.string().min(2).max(120),
    email: z.string().email(),
    phone: z.string().min(7).max(30),
  }),
  shipping: z.object({
    address: z.string().min(4).max(240),
    city: z.enum(EGYPT_GOVERNORATES),
    postalCode: z.string().max(20).optional(),
  }),
  paymentMethod: z.literal("Cash on Delivery"),
  items: z.array(checkoutItemSchema).min(1),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
