export interface Branch {
  branchId: number;
  branchCode: string;
  branchName: string;
  createdAt: string;
}

export interface CreateBranchRequest {
  branchCode: string;
  branchName: string;
}

export interface Course {
  courseId: number;
  courseCode: string;
  courseName: string;
  courseFee: number;
}

export interface CreateCourseRequest {
  courseCode: string;
  courseName: string;
  courseFee: number;
}

export interface Program {
  programId: number;
  programName: string;
  programCode: string;
  createdAt: string;
  updatedAt: string;
  courses: Course[];
}

export interface CreateProgramRequest {
  programName: string;
  programCode: string;
  courseIds?: number[] | null;
  courses?: CreateCourseRequest[] | null;
}

export interface CreateProgramResponse {
  programId: number;
  programName: string;
  programCode: string;
  courses: number[];
}

export interface UpdateCourseFeeRequest {
  courseFee: number;
}

export interface CreateStudentRequest {
  studentName: string;
  email: string;
  phone: string;
  branchId: number;
  programId: number;
  courseIds?: number[] | null;
}

export interface CreateStudentResponse {
  studentId: number;
  studentName: string;
  email: string;
  phone: string;
  branchId: number;
  programId: number;
  createdAt: string;
  enrolledCourseIds: number[];
}

export interface StudentSummary {
  studentId: number;
  studentName: string;
  email: string;
  phone: string;
  branchId: number;
  programId: number;
  createdAt: string;
  totalFee: number;
  totalPaid: number;
  due: number;
}

export interface StudentInfo {
  studentId: number;
  studentName: string;
  email: string;
  phone: string;
  branchId: number;
  programId: number;
  createdAt: string;
}

export interface PaymentRecord {
  paymentId: number;
  paidAmount: number;
  paidAt: string;
  isReversed: boolean;
  reversedAt: string | null;
}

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

export interface StudentDetailsResponse {
  student: StudentInfo;
  totalFee: number;
  totalPaid: number;
  due: number;
  courses: StudentCourseLedger[];
}

export interface CreatePaymentRequest {
  studentCourseId: number;
  amount: number;
}

export interface CreatePaymentResponse {
  paymentId: number;
  studentId: number;
  studentCourseId: number;
  paidAmount: number;
  paidAt: string;
  dueAfterPayment: number;
}

export interface ReversePaymentResponse {
  paymentId: number;
  paidAmount: number;
  isReversed: boolean;
  reversedAt: string;
}

export interface CollectionEntry {
  paymentId: number;
  studentId: number;
  studentName: string;
  studentCourseId: number;
  amount: number;
  collectedAt: string;
  entryType: 'Payment' | 'Reversal' | string;
}

export interface BranchCollectionsResponse {
  branchId: number;
  date: string;
  totalCollection: number;
  collections: CollectionEntry[];
}
