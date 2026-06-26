import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { createPaymentForm } from "../components/createPaymentForm";
import type { MoneyText } from "../components/createMoneyText";
import type { TextField } from "../components/createTextField";

describe("createPaymentForm", () => {
  it("can be tested with fake dependencies", async () => {
    const tokenizePayment = vi.fn(async () => "tok_test_123");
    const logError = vi.fn();
    const onPaymentToken = vi.fn();

    const TextField: TextField = function TextField({
      label,
      value,
      onChange,
      type = "text",
      placeholder,
      disabled = false,
    }) {
      return (
        <label>
          <span>{label}</span>
          <input
            aria-label={label}
            type={type}
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        </label>
      );
    };

    const MoneyText: MoneyText = function MoneyText({ amount, currency }) {
      return <span>{`${currency} ${amount.toFixed(2)}`}</span>;
    };

    const PaymentForm = createPaymentForm({
      TextField,
      MoneyText,
      tokenizePayment,
      logError,
    });

    render(<PaymentForm total={110} currency="USD" onPaymentToken={onPaymentToken} />);

    const user = userEvent.setup();

    await user.type(screen.getByLabelText("Card number"), "4242 4242 4242 4242");
    await user.type(screen.getByLabelText("Expiry"), "12/30");
    await user.type(screen.getByLabelText("CVC"), "123");
    await user.click(screen.getByRole("button", { name: "Save payment" }));

    await waitFor(() => {
      expect(tokenizePayment).toHaveBeenCalledWith({
        cardNumber: "4242 4242 4242 4242",
        expiry: "12/30",
        cvc: "123",
      });
      expect(onPaymentToken).toHaveBeenCalledWith("tok_test_123");
    });

    expect(logError).not.toHaveBeenCalled();
  });
});
