"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import type { OrderStatus } from "@/features/orders/lib/constants";
import type { OrderActionResult } from "@/features/orders/lib/types";

type OwnedStoreContext =
  | {
      supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
      store: NonNullable<Awaited<ReturnType<typeof getMerchantStore>>>;
      user: { id: string };
    }
  | { error: "auth_required" | "store_not_found" };

async function getOwnedStoreContext(): Promise<OwnedStoreContext> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "auth_required" };
  }

  const store = await getMerchantStore(supabase, user.id);

  if (!store) {
    return { error: "store_not_found" };
  }

  return { supabase, store, user };
}

function revalidateOrders(orderId?: string) {
  revalidatePath("/dashboard/orders");
  revalidatePath("/[locale]/dashboard/orders", "page");

  if (orderId) {
    revalidatePath(`/dashboard/orders/${orderId}`);
    revalidatePath("/[locale]/dashboard/orders/[id]", "page");
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
): Promise<OrderActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { supabase, store } = ctx;

  const { data: existing, error: fetchError } = await supabase
    .from("orders")
    .select("id")
    .eq("id", orderId)
    .eq("store_id", store.id)
    .maybeSingle();

  if (fetchError) {
    return { success: false, error: "update_failed" };
  }

  if (!existing) {
    return { success: false, error: "not_found" };
  }

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .eq("store_id", store.id);

  if (error) {
    return { success: false, error: "update_failed" };
  }

  revalidateOrders(orderId);
  return { success: true, data: undefined };
}

export async function deleteOrderAction(
  orderId: string,
): Promise<OrderActionResult> {
  const ctx = await getOwnedStoreContext();
  if ("error" in ctx) {
    return { success: false, error: ctx.error };
  }

  const { supabase, store } = ctx;

  const { error } = await supabase
    .from("orders")
    .delete()
    .eq("id", orderId)
    .eq("store_id", store.id);

  if (error) {
    return { success: false, error: "delete_failed" };
  }

  revalidateOrders();
  return { success: true, data: undefined };
}
