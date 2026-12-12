export interface CreateStudentRequest {
  studentName: string;
  email: string;
  phone: string;
  branchId: number;
  programId: number;
  courseIds?: number[] | null;
}
