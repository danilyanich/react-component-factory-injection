import type {
  Cart,
  OrderRequest,
  OrderResult,
  PaymentDetails,
  PaymentToken,
  ShippingAddress,
} from "../domain/bookstoreTypes";
import { createBookRow } from "../components/createBookRow";
import { createBookstoreApp } from "../components/createBookstoreApp";
import { createCartSummary } from "../components/createCartSummary";
import { createCheckoutPage } from "../components/createCheckoutPage";
import { createMoneyText } from "../components/createMoneyText";
import { createOrderResult } from "../components/createOrderResult";
import { createPaymentForm } from "../components/createPaymentForm";
import { createPlaceOrderButton } from "../components/createPlaceOrderButton";
import { createShippingForm } from "../components/createShippingForm";
import { createTextField } from "../components/createTextField";

// This is the only place that assembles the full injected component graph.
export function createBookstoreFeature({
  loadCart,
  validateShippingAddress,
  tokenizePayment,
  placeOrder,
  trackEvent,
  logError,
  locale,
}: {
  loadCart: () => Promise<Cart>;
  validateShippingAddress: (address: ShippingAddress) => Promise<boolean>;
  tokenizePayment: (paymentDetails: PaymentDetails) => Promise<PaymentToken>;
  placeOrder: (request: OrderRequest) => Promise<OrderResult>;
  trackEvent: (name: string, payload?: unknown) => void;
  logError: (error: unknown) => void;
  locale: string;
}) {
  const TextField = createTextField({});

  const MoneyText = createMoneyText({
    locale,
  });

  const BookRow = createBookRow({
    MoneyText,
  });

  const CartSummary = createCartSummary({
    BookRow,
    MoneyText,
  });

  const ShippingForm = createShippingForm({
    TextField,
    validateShippingAddress,
    logError,
  });

  const PaymentForm = createPaymentForm({
    TextField,
    MoneyText,
    tokenizePayment,
    logError,
  });

  const PlaceOrderButton = createPlaceOrderButton({
    placeOrder,
    trackEvent,
    logError,
  });

  const OrderResultView = createOrderResult({
    MoneyText,
  });

  const CheckoutPage = createCheckoutPage({
    loadCart,
    CartSummary,
    ShippingForm,
    PaymentForm,
    PlaceOrderButton,
    OrderResultView,
    logError,
  });

  const BookstoreApp = createBookstoreApp({
    CheckoutPage,
  });

  return {
    TextField,
    MoneyText,
    BookRow,
    CartSummary,
    ShippingForm,
    PaymentForm,
    PlaceOrderButton,
    OrderResultView,
    CheckoutPage,
    BookstoreApp,
  };
}
