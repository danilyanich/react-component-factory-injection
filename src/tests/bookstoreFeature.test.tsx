import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createBookstoreFeature } from "../composition/createBookstoreFeature";
import type { Cart, OrderRequest, OrderResult, PaymentDetails, ShippingAddress } from "../domain/bookstoreTypes";

describe("createBookstoreFeature", () => {
  it("wires a runnable app", async () => {
    const cart: Cart = {
      items: [
        {
          id: "book-1",
          title: "Composable Frontends",
          author: "Terry Example",
          price: 33,
        },
      ],
      currency: "USD",
      total: 33,
    };

    const loadCart = vi.fn(async () => cart);
    const validateShippingAddress = vi.fn(async (_address: ShippingAddress) => true);
    const tokenizePayment = vi.fn(async (_paymentDetails: PaymentDetails) => "tok_feature");
    const placeOrder = vi.fn(async (_request: OrderRequest): Promise<OrderResult> => ({
      status: "success",
      order: {
        id: "ORD-feature",
        total: 33,
        currency: "USD",
      },
    }));
    const trackEvent = vi.fn();
    const logError = vi.fn();

    const bookstore = createBookstoreFeature({
      loadCart,
      validateShippingAddress,
      tokenizePayment,
      placeOrder,
      trackEvent,
      logError,
      locale: "en-US",
    });

    expect(bookstore.BookstoreApp).toBeTypeOf("function");
    expect(bookstore.CheckoutPage).toBeTypeOf("function");
    expect(bookstore.PaymentForm).toBeTypeOf("function");

    render(<bookstore.BookstoreApp />);

    expect(screen.getByRole("heading", { name: "Component Factory DI Bookstore" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Composable Frontends")).toBeInTheDocument();
    });

    expect(loadCart).toHaveBeenCalledTimes(1);
    expect(logError).not.toHaveBeenCalled();
  });
});
