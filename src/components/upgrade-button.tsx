"use client";

import { useState, useCallback } from "react";
import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { createCheckoutSession } from "@/app/actions/stripe";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

export function UpgradeButton() {
  const [showCheckout, setShowCheckout] = useState(false);

  const fetchClientSecret = useCallback(async () => {
    const secret = await createCheckoutSession();
    if (!secret) throw new Error("Failed to create checkout session");
    return secret;
  }, []);

  if (showCheckout) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold">Upgrade to Pro</h3>
            <button
              onClick={() => setShowCheckout(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl"
            >
              &times;
            </button>
          </div>
          <div className="p-4">
            <EmbeddedCheckoutProvider
              stripe={stripePromise}
              options={{ fetchClientSecret }}
            >
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowCheckout(true)}
      className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-medium hover:from-purple-700 hover:to-blue-700 transition shadow-sm"
    >
      Upgrade to Pro &mdash; $9.99/mo
    </button>
  );
}
