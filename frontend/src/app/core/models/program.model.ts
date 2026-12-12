import { Course } from './course.model';

export interface Program {
  programId: number;
  programName: string;
  programCode: string;
  createdAt: string;
  updatedAt: string;
  courses: Course[];
}
