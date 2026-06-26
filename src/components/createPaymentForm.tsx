import type { FormEvent } from "react";
import { useState } from "react";

import type { PaymentDetails, PaymentToken } from "../domain/bookstoreTypes";
import type { MoneyText } from "./createMoneyText";
import type { TextField } from "./createTextField";

export type PaymentForm = ReturnType<typeof createPaymentForm>;

export function createPaymentForm({
  TextField,
  MoneyText,
  tokenizePayment,
  logError,
}: {
  TextField: TextField;
  MoneyText: MoneyText;
  tokenizePayment: (paymentDetails: PaymentDetails) => Promise<PaymentToken>;
  logError: (error: unknown) => void;
}) {
  return function PaymentForm({
    total,
    currency,
    onPaymentToken,
  }: {
    total: number;
    currency: string;
    onPaymentToken: (paymentToken: PaymentToken) => void;
  }) {
    const [paymentDetails, setPaymentDetails] = useState<PaymentDetails>({
      cardNumber: "",
      expiry: "",
      cvc: "",
    });
    const [status, setStatus] = useState<"idle" | "tokenizing" | "success" | "error">("idle");
    const [message, setMessage] = useState<string | null>(null);

    function updateField(field: keyof PaymentDetails, value: string) {
      setPaymentDetails((current) => ({
        ...current,
        [field]: value,
      }));

      if (status !== "idle") {
        setStatus("idle");
        setMessage(null);
      }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
      event.preventDefault();
      setStatus("tokenizing");
      setMessage("Tokenizing payment details...");

      try {
        const paymentToken = await tokenizePayment(paymentDetails);

        setStatus("success");
        setMessage("Payment details saved.");
        onPaymentToken(paymentToken);
      } catch (error) {
        logError(error);
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "We could not process the payment details.");
      }
    }

    return (
      <section className="panel" aria-labelledby="payment-form-title">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Step 2</p>
            <h2 id="payment-form-title">Payment details</h2>
          </div>
          <p className="panel__meta">
            Charge amount: <MoneyText amount={total} currency={currency} />
          </p>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <TextField
            label="Card number"
            value={paymentDetails.cardNumber}
            placeholder="4242 4242 4242 4242"
            disabled={status === "tokenizing"}
            onChange={(value) => updateField("cardNumber", value)}
          />
          <TextField
            label="Expiry"
            value={paymentDetails.expiry}
            placeholder="12/30"
            disabled={status === "tokenizing"}
            onChange={(value) => updateField("expiry", value)}
          />
          <TextField
            label="CVC"
            value={paymentDetails.cvc}
            placeholder="123"
            disabled={status === "tokenizing"}
            onChange={(value) => updateField("cvc", value)}
          />

          <p className="hint">Use any 16-digit card. A card ending in 0000 triggers an order failure.</p>

          <button className="button" type="submit" disabled={status === "tokenizing"}>
            {status === "tokenizing" ? "Saving..." : "Save payment"}
          </button>

          {message ? (
            <p
              className={status === "error" ? "message message--error" : "message message--success"}
              role="status"
            >
              {message}
            </p>
          ) : null}
        </form>
      </section>
    );
  };
}
