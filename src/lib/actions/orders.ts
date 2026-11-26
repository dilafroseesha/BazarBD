"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/data";
import { site } from "@/lib/site";
import { getSessionUser } from "@/lib/auth/session";
import type { PaymentMethod, ShippingAddress } from "@/lib/data/types";

export type PlaceOrderInput = {
  items: { productId: string; qty: number }[];
  customer: ShippingAddress;
  paymentMethod: PaymentMethod;
  promoCode?: string;
};

export type PlaceOrderResult =
  | { ok: true; orderId: string; orderNumber: string }
  | { ok: false; error: string };

export async function placeOrderAction(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Please log in to place your order." };

  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { ok: false, error: "Your cart is empty." };
  }
  if (input.items.length > 50) {
    return { ok: false, error: "That is more than 50 items. Please split the order." };
  }

  const customer = input.customer;
  if (!customer?.name || customer.name.trim().length < 2) {
    return { ok: false, error: "Enter the recipient's full name." };
  }
  if (!/^01[3-9]\d{8}$/.test(customer.phone?.replace(/\s|-/g, "") ?? "")) {
    return { ok: false, error: "Enter a valid 11-digit Bangladeshi mobile number." };
  }
  if (!site.divisions.includes(customer.division as (typeof site.divisions)[number])) {
    return { ok: false, error: "Choose a division." };
  }
  if (!customer.city?.trim() || customer.address?.trim().length < 6) {
    return { ok: false, error: "Enter your city and a full delivery address." };
  }
  if (input.paymentMethod !== "cod" && input.paymentMethod !== "bkash") {
    return { ok: false, error: "Choose a payment method." };
  }

  try {
    const order = await db.createOrder(user.id, {
      items: input.items,
      customer: {
        ...customer,
        email: customer.email || user.email,
        phone: customer.phone.replace(/\s|-/g, ""),
      },
      paymentMethod: input.paymentMethod,
      promoCode: input.promoCode,
    });

    revalidatePath("/account");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return { ok: true, orderId: order.id, orderNumber: order.number };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Could not place the order. Try again.",
    };
  }
}
