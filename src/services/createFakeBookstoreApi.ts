import type {
  Cart,
  OrderRequest,
  OrderResult,
  PaymentDetails,
  ShippingAddress,
} from "../domain/bookstoreTypes";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const books = [
  {
    id: "book-refactoring-ui",
    title: "Refactoring UI",
    author: "Adam Wathan & Steve Schoger",
    price: 39,
  },
  {
    id: "book-domain-modeling",
    title: "Learning Domain-Driven Design",
    author: "Vlad Khononov",
    price: 44,
  },
  {
    id: "book-react-patterns",
    title: "Advanced React Patterns",
    author: "Mitali Rao",
    price: 27,
  },
];

export function createFakeBookstoreApi() {
  let orderCounter = 1000;

  return {
    async loadCart(): Promise<Cart> {
      await delay(500);

      return {
        items: books,
        currency: "USD",
        total: books.reduce((sum, book) => sum + book.price, 0),
      };
    },

    async validateShippingAddress(address: ShippingAddress): Promise<boolean> {
      await delay(350);

      return [
        address.fullName,
        address.addressLine1,
        address.city,
        address.country,
      ].every((value) => value.trim().length > 1) && address.postalCode.trim().length >= 4;
    },

    async tokenizePayment(paymentDetails: PaymentDetails): Promise<string> {
      await delay(450);

      const digitsOnly = paymentDetails.cardNumber.replace(/\D/g, "");

      if (digitsOnly.length !== 16 || paymentDetails.expiry.trim().length < 4 || paymentDetails.cvc.trim().length < 3) {
        throw new Error("Payment details look incomplete.");
      }

      if (digitsOnly.endsWith("0000")) {
        return `tok_declined_${digitsOnly.slice(-4)}`;
      }

      return `tok_${digitsOnly.slice(-4)}_${Date.now()}`;
    },

    async placeOrder(request: OrderRequest): Promise<OrderResult> {
      await delay(650);

      if (request.paymentToken.includes("declined")) {
        return {
          status: "failure",
          message: "The bank declined this card. Try another test card.",
        };
      }

      if (request.shippingAddress.postalCode.trim() === "00000") {
        return {
          status: "failure",
          message: "This demo does not deliver to postal code 00000.",
        };
      }

      orderCounter += 1;

      return {
        status: "success",
        order: {
          id: `ORD-${orderCounter}`,
          total: books.reduce((sum, book) => sum + book.price, 0),
          currency: "USD",
        },
      };
    },
  };
}
