import { PaymentRecord } from './payment-record.model';

export interface StudentCourseLedger {
  studentCourseId: number;
  courseId: number;
  courseCode: string;
  courseName: string;
  feeAtEnrollment: number;
  enrolledAt: string;
  paid: number;
  due: number;
  payments: PaymentRecord[];
}
