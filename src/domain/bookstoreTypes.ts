export type Book = {
  id: string;
  title: string;
  author: string;
  price: number;
};

export type Cart = {
  items: Book[];
  currency: string;
  total: number;
};

export type ShippingAddress = {
  fullName: string;
  addressLine1: string;
  city: string;
  postalCode: string;
  country: string;
};

export type PaymentDetails = {
  cardNumber: string;
  expiry: string;
  cvc: string;
};

export type PaymentToken = string;

export type Order = {
  id: string;
  total: number;
  currency: string;
};

export type OrderRequest = {
  shippingAddress: ShippingAddress;
  paymentToken: PaymentToken;
};

export type OrderResult =
  | {
      status: "success";
      order: Order;
    }
  | {
      status: "failure";
      message: string;
    };
