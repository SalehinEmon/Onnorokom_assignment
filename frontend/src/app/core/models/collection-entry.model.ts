export interface CollectionEntry {
  paymentId: number;
  studentId: number;
  studentName: string;
  studentCourseId: number;
  amount: number;
  collectedAt: string;
  entryType: 'Payment' | 'Reversal' | string;
}
