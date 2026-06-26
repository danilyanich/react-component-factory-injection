# Component Factory DI Bookstore

This repo is a small React + TypeScript example app that demonstrates component-level dependency injection through component factories.

## What component factory DI is

Instead of defining a component once and letting it reach outward for services or child components, this app defines dependency-injected components as factory functions. Each factory receives its dependencies up front and returns a named React component.

That means dependency resolution happens before render time and stays visible in ordinary TypeScript function calls.

## Why this app avoids Context and containers

This example is intentionally not using React Context, a DI container, a service locator, or global service imports because the goal is to make the dependency graph explicit.

With this style:

- Parent components state exactly which child components they depend on.
- Components never import concrete services from inside the injected graph.
- Tests replace dependencies by calling factories with fakes instead of mocking modules.
- Dependency resolution is plain TypeScript, not framework magic.

## How dependency resolution works

The feature composition root is `src/composition/createBookstoreFeature.tsx`.

It is the only file that assembles the full graph. It wires the graph bottom-up by calling factory functions and passing the returned components into higher-level factories.

Dependency resolution is just ordinary function calls in this order:

```txt
1. Create TextField
2. Create MoneyText
3. Create BookRow
4. Create CartSummary
5. Create ShippingForm
6. Create PaymentForm
7. Create PlaceOrderButton
8. Create OrderResultView
9. Create CheckoutPage
10. Create BookstoreApp
```

## How child components are injected into parent components

Parent components receive child component types as dependencies.

Examples:

- `createBookRow` receives `MoneyText`
- `createCartSummary` receives `BookRow` and `MoneyText`
- `createCheckoutPage` receives `CartSummary`, `ShippingForm`, `PaymentForm`, `PlaceOrderButton`, and `OrderResultView`

Because parent components only depend on injected child component types, they never need to import concrete child implementations from the injected graph.

## How services are injected

Services are plain functions created outside React in `src/services/` and injected into factories through the composition root.

Examples:

- `createShippingForm` receives `validateShippingAddress` and `logError`
- `createPaymentForm` receives `tokenizePayment` and `logError`
- `createPlaceOrderButton` receives `placeOrder`, `trackEvent`, and `logError`
- `createCheckoutPage` receives `loadCart`

`src/main.tsx` creates the fake in-memory services, calls `createBookstoreFeature`, and renders the returned `BookstoreApp`.

## How the app is tested without module mocks

Tests do not mock imports.

Instead they create components directly with fake dependencies:

- `src/tests/paymentForm.test.tsx` builds `PaymentForm` with fake `TextField`, fake `MoneyText`, fake `tokenizePayment`, and fake `logError`
- `src/tests/checkoutPage.test.tsx` builds `CheckoutPage` with fake child components so the parent can be tested without the real subtree
- `src/tests/bookstoreFeature.test.tsx` calls the real composition root with fake services and renders the resulting app

This keeps tests local and explicit: the dependency replacement is visible in the test itself.

## Conventions

```txt
1. Components that need dependencies are created by `createComponentName`.
2. Factories accept one object argument.
3. Dependencies are destructured in the factory argument.
4. Dependency object types are inlined.
5. The returned component is a named function.
6. The returned component’s prop type is inlined in the component argument.
7. Components export their type as `ReturnType<typeof createComponentName>`.
8. Parent components receive child component types as dependencies.
9. Components do not refer to a `deps` object.
10. Components do not set `displayName`; the returned named function is required instead.
11. Components do not import concrete services.
12. Components do not import concrete child components if those children are part of the injected graph.
13. The feature composition root wires the graph bottom-up.
```

## Example dependency graph

```txt
TextField
MoneyText

BookRow
└─ MoneyText

CartSummary
├─ BookRow
└─ MoneyText

ShippingForm
├─ TextField
├─ validateShippingAddress
└─ logError

PaymentForm
├─ TextField
├─ MoneyText
├─ tokenizePayment
└─ logError

PlaceOrderButton
├─ placeOrder
├─ trackEvent
└─ logError

OrderResultView
└─ MoneyText

CheckoutPage
├─ loadCart
├─ CartSummary
├─ ShippingForm
├─ PaymentForm
├─ PlaceOrderButton
├─ OrderResultView
└─ logError

BookstoreApp
└─ CheckoutPage
```

## Project structure

```txt
src/
  domain/
    bookstoreTypes.ts
  services/
    createFakeAnalytics.ts
    createFakeBookstoreApi.ts
    createFakeLogger.ts
  components/
    createBookRow.tsx
    createBookstoreApp.tsx
    createCartSummary.tsx
    createCheckoutPage.tsx
    createMoneyText.tsx
    createOrderResult.tsx
    createPaymentForm.tsx
    createPlaceOrderButton.tsx
    createShippingForm.tsx
    createTextField.tsx
  composition/
    createBookstoreFeature.tsx
  tests/
    bookstoreFeature.test.tsx
    checkoutPage.test.tsx
    paymentForm.test.tsx
    setup.ts
  main.tsx
  styles.css
```

## Running the app

```bash
npm install
npm run dev
npm test
```

## Demo behavior

- The cart loads from a fake async API.
- Shipping validation and payment tokenization are fake async service calls.
- Placing the order is a fake async service call.
- A card ending in `0000` triggers an order failure after tokenization.
- Postal code `00000` triggers an order failure during order placement.

The point of the app is clarity, not cleverness: the dependency graph is explicit and fully assembled with ordinary function calls.
