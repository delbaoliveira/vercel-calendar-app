"use server";

import { auth } from "@clerk/nextjs/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

export async function createCheckoutSession() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const supabase = await createClient();

  // Check if user already has a subscription record
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", userId)
    .single();

  let customerId = sub?.stripe_customer_id;

  if (!customerId) {
    const customer = await stripe.customers.create({
      metadata: { userId },
    });
    customerId = customer.id;

    await supabase.from("subscriptions").upsert({
      user_id: userId,
      stripe_customer_id: customerId,
      status: "inactive",
      plan: "free",
    });
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    ui_mode: "embedded",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "Calendar Pro",
            description:
              "Unlimited events, color coding, and priority support",
          },
          unit_amount: 999, // $9.99/month
          recurring: { interval: "month" },
        },
        quantity: 1,
      },
    ],
    mode: "subscription",
    redirect_on_completion: "never",
    metadata: { userId },
  });

  return session.client_secret;
}

export async function getSubscriptionStatus() {
  const { userId } = await auth();
  if (!userId) return { plan: "free", status: "inactive" };

  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("plan, status")
    .eq("user_id", userId)
    .single();

  return data ?? { plan: "free", status: "inactive" };
}
