import { StudentCourseLedger } from './student-course-ledger.model';
import { StudentInfo } from './student-info.model';

export interface StudentDetailsResponse {
  student: StudentInfo;
  totalFee: number;
  totalPaid: number;
  due: number;
  courses: StudentCourseLedger[];
}
