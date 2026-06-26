import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { CartSummary } from "../components/createCartSummary";
import { createCheckoutPage } from "../components/createCheckoutPage";
import type { OrderResultView } from "../components/createOrderResult";
import type { PaymentForm } from "../components/createPaymentForm";
import type { PlaceOrderButton } from "../components/createPlaceOrderButton";
import type { ShippingForm } from "../components/createShippingForm";
import type { Cart } from "../domain/bookstoreTypes";

describe("createCheckoutPage", () => {
  it("can be tested with fake child components", async () => {
    const cart: Cart = {
      items: [
        {
          id: "book-1",
          title: "Test-Driven React",
          author: "Sam Example",
          price: 25,
        },
      ],
      currency: "USD",
      total: 25,
    };

    const loadCart = vi.fn(async () => cart);
    const logError = vi.fn();

    const CartSummary: CartSummary = function CartSummary({ cart }) {
      return <div>{`Cart summary for ${cart.items[0].title}`}</div>;
    };

    const ShippingForm: ShippingForm = function ShippingForm({ onValidAddress }) {
      return (
        <button
          type="button"
          onClick={() =>
            onValidAddress({
              fullName: "Ada Lovelace",
              addressLine1: "12 Example Street",
              city: "London",
              postalCode: "E1 6AN",
              country: "United Kingdom",
            })
          }
        >
          Fake shipping
        </button>
      );
    };

    const PaymentForm: PaymentForm = function PaymentForm({ onPaymentToken }) {
      return (
        <button type="button" onClick={() => onPaymentToken("tok_fake")}> 
          Fake payment
        </button>
      );
    };

    const PlaceOrderButton: PlaceOrderButton = function PlaceOrderButton({
      shippingAddress,
      paymentToken,
      onOrderResult,
    }) {
      return (
        <button
          type="button"
          disabled={!shippingAddress || !paymentToken}
          onClick={() =>
            onOrderResult({
              status: "success",
              order: {
                id: "ORD-test",
                total: 25,
                currency: "USD",
              },
            })
          }
        >
          Fake place order
        </button>
      );
    };

    const OrderResultView: OrderResultView = function OrderResultView({ result }) {
      return <div>{result ? result.status : "no result"}</div>;
    };

    const CheckoutPage = createCheckoutPage({
      loadCart,
      CartSummary,
      ShippingForm,
      PaymentForm,
      PlaceOrderButton,
      OrderResultView,
      logError,
    });

    render(<CheckoutPage />);

    expect(screen.getByText("Loading your cart...")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Cart summary for Test-Driven React")).toBeInTheDocument();
    });

    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Fake shipping" }));
    await user.click(screen.getByRole("button", { name: "Fake payment" }));

    const placeOrderButton = screen.getByRole("button", { name: "Fake place order" });
    expect(placeOrderButton).toBeEnabled();

    await user.click(placeOrderButton);

    expect(screen.getByText("success")).toBeInTheDocument();
    expect(loadCart).toHaveBeenCalledTimes(1);
    expect(logError).not.toHaveBeenCalled();
  });
});
