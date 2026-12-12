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
