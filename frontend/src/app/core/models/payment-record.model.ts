export interface PaymentRecord {
  paymentId: number;
  paidAmount: number;
  paidAt: string;
  isReversed: boolean;
  reversedAt: string | null;
}
