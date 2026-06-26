import { useEffect, useState } from "react";

import type {
  Cart,
  OrderResult,
  PaymentToken,
  ShippingAddress,
} from "../domain/bookstoreTypes";
import type { CartSummary } from "./createCartSummary";
import type { OrderResultView } from "./createOrderResult";
import type { PaymentForm } from "./createPaymentForm";
import type { PlaceOrderButton } from "./createPlaceOrderButton";
import type { ShippingForm } from "./createShippingForm";

export type CheckoutPage = ReturnType<typeof createCheckoutPage>;

export function createCheckoutPage({
  loadCart,
  CartSummary,
  ShippingForm,
  PaymentForm,
  PlaceOrderButton,
  OrderResultView,
  logError,
}: {
  loadCart: () => Promise<Cart>;
  CartSummary: CartSummary;
  ShippingForm: ShippingForm;
  PaymentForm: PaymentForm;
  PlaceOrderButton: PlaceOrderButton;
  OrderResultView: OrderResultView;
  logError: (error: unknown) => void;
}) {
  return function CheckoutPage() {
    const [cart, setCart] = useState<Cart | null>(null);
    const [shippingAddress, setShippingAddress] = useState<ShippingAddress | null>(null);
    const [paymentToken, setPaymentToken] = useState<PaymentToken | null>(null);
    const [orderResult, setOrderResult] = useState<OrderResult | null>(null);
    const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");

    useEffect(() => {
      let isActive = true;

      async function loadCheckoutCart() {
        try {
          const nextCart = await loadCart();

          if (!isActive) {
            return;
          }

          setCart(nextCart);
          setLoadState("ready");
        } catch (error) {
          logError(error);

          if (!isActive) {
            return;
          }

          setLoadState("error");
        }
      }

      void loadCheckoutCart();

      return () => {
        isActive = false;
      };
    }, [loadCart, logError]);

    function handleValidAddress(nextAddress: ShippingAddress) {
      setShippingAddress(nextAddress);
      setOrderResult(null);
    }

    function handlePaymentToken(nextPaymentToken: PaymentToken) {
      setPaymentToken(nextPaymentToken);
      setOrderResult(null);
    }

    function handleOrderResult(nextOrderResult: OrderResult) {
      setOrderResult(nextOrderResult);
    }

    if (loadState === "loading") {
      return (
        <section className="panel">
          <p className="eyebrow">Checkout</p>
          <h2>Loading your cart...</h2>
        </section>
      );
    }

    if (loadState === "error" || !cart) {
      return (
        <section className="panel panel--danger">
          <p className="eyebrow">Checkout</p>
          <h2>We could not load the cart</h2>
          <p>Refresh the page to try the fake in-memory services again.</p>
        </section>
      );
    }

    return (
      <div className="checkout-layout">
        <CartSummary cart={cart} />

        <div className="checkout-flow">
          <section className="panel" aria-labelledby="checkout-status-title">
            <div className="panel__header">
              <div>
                <p className="eyebrow">Progress</p>
                <h2 id="checkout-status-title">Checkout status</h2>
              </div>
            </div>

            <div className="status-grid">
              <div className={shippingAddress ? "status-chip status-chip--ready" : "status-chip"}>
                Shipping: {shippingAddress ? "ready" : "not ready"}
              </div>
              <div className={paymentToken ? "status-chip status-chip--ready" : "status-chip"}>
                Payment: {paymentToken ? "ready" : "not ready"}
              </div>
            </div>
          </section>

          <ShippingForm onValidAddress={handleValidAddress} />
          <PaymentForm total={cart.total} currency={cart.currency} onPaymentToken={handlePaymentToken} />

          <section className="panel" aria-labelledby="place-order-title">
            <div className="panel__header">
              <div>
                <p className="eyebrow">Step 3</p>
                <h2 id="place-order-title">Submit order</h2>
              </div>
            </div>

            <PlaceOrderButton
              shippingAddress={shippingAddress}
              paymentToken={paymentToken}
              onOrderResult={handleOrderResult}
            />
          </section>

          <OrderResultView result={orderResult} />
        </div>
      </div>
    );
  };
}
