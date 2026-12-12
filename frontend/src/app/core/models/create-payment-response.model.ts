export interface CreatePaymentResponse {
  paymentId: number;
  studentId: number;
  studentCourseId: number;
  paidAmount: number;
  paidAt: string;
  dueAfterPayment: number;
}
