import type { Cart } from "../domain/bookstoreTypes";
import type { BookRow } from "./createBookRow";
import type { MoneyText } from "./createMoneyText";

export type CartSummary = ReturnType<typeof createCartSummary>;

export function createCartSummary({
  BookRow,
  MoneyText,
}: {
  BookRow: BookRow;
  MoneyText: MoneyText;
}) {
  return function CartSummary({
    cart,
  }: {
    cart: Cart;
  }) {
    return (
      <section className="panel" aria-labelledby="cart-summary-title">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Cart</p>
            <h2 id="cart-summary-title">Your books</h2>
          </div>
        </div>

        <ul className="book-list">
          {cart.items.map((book) => (
            <BookRow key={book.id} book={book} currency={cart.currency} />
          ))}
        </ul>

        <div className="summary-row summary-row--total">
          <span>Total</span>
          <strong>
            <MoneyText amount={cart.total} currency={cart.currency} />
          </strong>
        </div>
      </section>
    );
  };
}
