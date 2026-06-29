import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validation/checkout";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid checkout payload", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const supabase = createServiceClient();
  const orderNumber = `ORD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  const { data: order, error } = await supabase.rpc("create_checkout_order", {
    p_order_number: orderNumber,
    p_customer_name: input.customer.fullName,
    p_customer_email: input.customer.email,
    p_customer_phone: input.customer.phone,
    p_shipping_address: input.shipping.address,
    p_shipping_city: input.shipping.city,
    p_shipping_postal_code: input.shipping.postalCode ?? null,
    p_payment_method: input.paymentMethod,
    p_items: input.items.map((item) => ({
      product_id: item.productId,
      size: item.size,
      quantity: item.quantity,
    })),
  });

  if (error || !order) {
    const message = error?.message ?? "Failed to create order";
    const status = message.includes("left for") || message.includes("unavailable") ? 409 : 500;
    return NextResponse.json({ error: message }, { status });
  }

  const responseOrder = Array.isArray(order) ? order[0] : order;

  return NextResponse.json({
    order: {
      id: responseOrder.id,
      order_number: responseOrder.order_number,
      total_egp: responseOrder.total_egp,
      status: responseOrder.status,
    },
  });
}
