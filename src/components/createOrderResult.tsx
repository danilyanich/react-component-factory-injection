import type { OrderResult as BookstoreOrderResult } from "../domain/bookstoreTypes";
import type { MoneyText } from "./createMoneyText";

export type OrderResultView = ReturnType<typeof createOrderResult>;

export function createOrderResult({
  MoneyText,
}: {
  MoneyText: MoneyText;
}) {
  return function OrderResult({
    result,
  }: {
    result: BookstoreOrderResult | null;
  }) {
    if (!result) {
      return null;
    }

    if (result.status === "failure") {
      return (
        <section className="panel panel--danger" aria-live="polite">
          <p className="eyebrow">Order status</p>
          <h2>Order failed</h2>
          <p>{result.message}</p>
        </section>
      );
    }

    return (
      <section className="panel panel--success" aria-live="polite">
        <p className="eyebrow">Order status</p>
        <h2>Order confirmed</h2>
        <p>Your order id is {result.order.id}.</p>
        <p>
          Charged amount: <MoneyText amount={result.order.total} currency={result.order.currency} />
        </p>
      </section>
    );
  };
}
