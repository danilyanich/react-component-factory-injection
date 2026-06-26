import type { FormEvent } from "react";
import { useState } from "react";

import type { ShippingAddress } from "../domain/bookstoreTypes";
import type { TextField } from "./createTextField";

export type ShippingForm = ReturnType<typeof createShippingForm>;

export function createShippingForm({
  TextField,
  validateShippingAddress,
  logError,
}: {
  TextField: TextField;
  validateShippingAddress: (address: ShippingAddress) => Promise<boolean>;
  logError: (error: unknown) => void;
}) {
  return function ShippingForm({
    onValidAddress,
  }: {
    onValidAddress: (address: ShippingAddress) => void;
  }) {
    const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
      fullName: "",
      addressLine1: "",
      city: "",
      postalCode: "",
      country: "",
    });
    const [status, setStatus] = useState<"idle" | "validating" | "success" | "error">("idle");
    const [message, setMessage] = useState<string | null>(null);

    function updateField(field: keyof ShippingAddress, value: string) {
      setShippingAddress((current) => ({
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

      const nextAddress = {
        fullName: shippingAddress.fullName.trim(),
        addressLine1: shippingAddress.addressLine1.trim(),
        city: shippingAddress.city.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: shippingAddress.country.trim(),
      };

      setStatus("validating");
      setMessage("Validating shipping address...");

      try {
        const isValid = await validateShippingAddress(nextAddress);

        if (!isValid) {
          setStatus("error");
          setMessage("Enter a complete shipping address before continuing.");
          return;
        }

        setStatus("success");
        setMessage("Shipping address saved.");
        onValidAddress(nextAddress);
      } catch (error) {
        logError(error);
        setStatus("error");
        setMessage("We could not validate the address right now.");
      }
    }

    return (
      <section className="panel" aria-labelledby="shipping-form-title">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Step 1</p>
            <h2 id="shipping-form-title">Shipping details</h2>
          </div>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <TextField
            label="Full name"
            value={shippingAddress.fullName}
            placeholder="Ada Lovelace"
            disabled={status === "validating"}
            onChange={(value) => updateField("fullName", value)}
          />
          <TextField
            label="Address line 1"
            value={shippingAddress.addressLine1}
            placeholder="12 Example Street"
            disabled={status === "validating"}
            onChange={(value) => updateField("addressLine1", value)}
          />
          <TextField
            label="City"
            value={shippingAddress.city}
            placeholder="London"
            disabled={status === "validating"}
            onChange={(value) => updateField("city", value)}
          />
          <TextField
            label="Postal code"
            value={shippingAddress.postalCode}
            placeholder="SW1A 1AA"
            disabled={status === "validating"}
            onChange={(value) => updateField("postalCode", value)}
          />
          <TextField
            label="Country"
            value={shippingAddress.country}
            placeholder="United Kingdom"
            disabled={status === "validating"}
            onChange={(value) => updateField("country", value)}
          />

          <button className="button" type="submit" disabled={status === "validating"}>
            {status === "validating" ? "Validating..." : "Save shipping"}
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
