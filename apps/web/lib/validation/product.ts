import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category: z.enum(["shirts", "sweatshirts", "jeans", "sweatpants"]),
  priceEgp: z.number().int().nonnegative(),
  description: z.string().max(5000).default(""),
  collectionId: z.string().uuid().nullable().optional(),
  isNew: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  images: z.array(z.object({ url: z.string().url(), alt: z.string().optional() })).min(1),
  sizes: z.array(
    z.object({
      size: z.string().min(1).max(12),
      stock: z.number().int().nonnegative(),
    }),
  ).min(1),
});

export type ProductInput = z.infer<typeof productSchema>;
