import { useState } from "react";

import type { OrderRequest, OrderResult, PaymentToken, ShippingAddress } from "../domain/bookstoreTypes";

export type PlaceOrderButton = ReturnType<typeof createPlaceOrderButton>;

export function createPlaceOrderButton({
  placeOrder,
  trackEvent,
  logError,
}: {
  placeOrder: (request: OrderRequest) => Promise<OrderResult>;
  trackEvent: (name: string, payload?: unknown) => void;
  logError: (error: unknown) => void;
}) {
  return function PlaceOrderButton({
    shippingAddress,
    paymentToken,
    onOrderResult,
  }: {
    shippingAddress: ShippingAddress | null;
    paymentToken: PaymentToken | null;
    onOrderResult: (result: OrderResult) => void;
  }) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const canPlaceOrder = shippingAddress !== null && paymentToken !== null;

    async function handleClick() {
      if (!shippingAddress || !paymentToken) {
        return;
      }

      setIsSubmitting(true);
      trackEvent("order_submission_started", {
        postalCode: shippingAddress.postalCode,
      });

      try {
        const result = await placeOrder({
          shippingAddress,
          paymentToken,
        });

        if (result.status === "success") {
          trackEvent("order_submission_succeeded", {
            orderId: result.order.id,
          });
        } else {
          trackEvent("order_submission_failed", {
            message: result.message,
          });
        }

        onOrderResult(result);
      } catch (error) {
        logError(error);
        trackEvent("order_submission_failed", {
          message: "unexpected_error",
        });
        onOrderResult({
          status: "failure",
          message: "We could not place the order right now.",
        });
      } finally {
        setIsSubmitting(false);
      }
    }

    return (
      <div className="order-action">
        <button className="button button--primary" type="button" disabled={!canPlaceOrder || isSubmitting} onClick={handleClick}>
          {isSubmitting ? "Placing order..." : "Place order"}
        </button>
        <p className="hint">
          {canPlaceOrder ? "Shipping and payment are ready." : "Complete shipping and payment before placing the order."}
        </p>
      </div>
    );
  };
}
