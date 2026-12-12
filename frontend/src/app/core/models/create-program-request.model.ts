import { CreateCourseRequest } from './create-course-request.model';

export interface CreateProgramRequest {
  programName: string;
  programCode: string;
  courseIds?: number[] | null;
  courses?: CreateCourseRequest[] | null;
}
