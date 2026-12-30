export type PaymentMethod = "cod" | "sslcommerz";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered";

export interface CreateOrderItem {
  productId: string;
  quantity: number;
}

export interface CreateOrderData {
  items: CreateOrderItem[];
  deliveryAddress: string;
  phone: string;
  paymentMethod: PaymentMethod;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  quantity: number;
  total: number;
}

export interface Order {
  _id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  storeId: string;
  storeName: string;
  items: OrderItem[];
  deliveryAddress: string;
  phone: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  subtotal: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}
