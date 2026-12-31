export type PaymentMethod = "cod" | "stripe";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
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

export interface CustomerOrderStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpent: number;
  ordersByStatus: Array<{ status: string; count: number }>;
  spendingTrend: Array<{ date: string; orders: number; revenue: number }>;
  topStores: Array<{
    storeName: string;
    orders: number;
    revenue: number;
  }>;
  recentOrders: Array<{
    _id: string;
    storeName: string;
    total: number;
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus;
    paymentMethod: PaymentMethod;
    createdAt: string;
  }>;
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
  transactionId?: string;
  orderStatus: OrderStatus;
  subtotal: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}
