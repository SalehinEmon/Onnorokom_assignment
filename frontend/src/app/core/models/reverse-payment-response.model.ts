export interface ReversePaymentResponse {
  paymentId: number;
  paidAmount: number;
  isReversed: boolean;
  reversedAt: string;
}
