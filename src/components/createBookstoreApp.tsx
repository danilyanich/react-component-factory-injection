import type { CheckoutPage } from "./createCheckoutPage";

export type BookstoreApp = ReturnType<typeof createBookstoreApp>;

export function createBookstoreApp({
  CheckoutPage,
}: {
  CheckoutPage: CheckoutPage;
}) {
  return function BookstoreApp() {
    return (
      <div className="app-shell">
        <header className="hero">
          <p className="eyebrow">React + TypeScript + Vite</p>
          <h1>Component Factory DI Bookstore</h1>
          <p className="hero__copy">
            This app wires services and child components explicitly through factory functions instead of using React
            Context, a DI container, or module mocks.
          </p>
        </header>

        <main>
          <CheckoutPage />
        </main>
      </div>
    );
  };
}
