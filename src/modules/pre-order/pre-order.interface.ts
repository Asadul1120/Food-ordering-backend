
export interface ICreatePreOrderEventInput {
  productId: string;

  title: string;
  description?: string;

  price: string;
  servesCount: number;

  includedItems: string[];

  bookingOpensAt: Date;
  bookingClosesAt: Date;
  cookingDate: Date;

  maxQuantity: number;
}

export interface IUpdatePreOrderEventInput {
  productId?: string;

  title?: string;
  description?: string | null;

  price?: string;
  servesCount?: number;

  includedItems?: string[];

  bookingOpensAt?: Date;
  bookingClosesAt?: Date;
  cookingDate?: Date;

  maxQuantity?: number;
}

export interface ICreatePreOrderReservationInput {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;

  quantity: number;

  orderNote?: string;

  paymentMethod: "CASH_ON_DELIVERY" | "BKASH";
}
