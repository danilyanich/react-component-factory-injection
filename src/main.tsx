import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { createBookstoreFeature } from "./composition/createBookstoreFeature";
import { createFakeAnalytics } from "./services/createFakeAnalytics";
import { createFakeBookstoreApi } from "./services/createFakeBookstoreApi";
import { createFakeLogger } from "./services/createFakeLogger";
import "./styles.css";

const api = createFakeBookstoreApi();
const analytics = createFakeAnalytics();
const logger = createFakeLogger();

const bookstore = createBookstoreFeature({
  loadCart: api.loadCart,
  validateShippingAddress: api.validateShippingAddress,
  tokenizePayment: api.tokenizePayment,
  placeOrder: api.placeOrder,
  trackEvent: analytics.trackEvent,
  logError: logger.logError,
  locale: navigator.language || "en-US",
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <bookstore.BookstoreApp />
  </StrictMode>,
);
