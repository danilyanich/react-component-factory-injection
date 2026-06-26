import type { Book } from "../domain/bookstoreTypes";
import type { MoneyText } from "./createMoneyText";

export type BookRow = ReturnType<typeof createBookRow>;

export function createBookRow({
  MoneyText,
}: {
  MoneyText: MoneyText;
}) {
  return function BookRow({
    book,
    currency,
  }: {
    book: Book;
    currency: string;
  }) {
    return (
      <li className="book-row">
        <div>
          <p className="book-row__title">{book.title}</p>
          <p className="book-row__author">{book.author}</p>
        </div>
        <strong className="book-row__price">
          <MoneyText amount={book.price} currency={currency} />
        </strong>
      </li>
    );
  };
}
