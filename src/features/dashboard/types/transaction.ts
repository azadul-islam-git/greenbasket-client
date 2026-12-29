export type Transaction = {
  transactionId: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  paymentStatus: "unpaid" | "pending" | "paid";
  paymentMethod: string;
  createdAt: string;
};
