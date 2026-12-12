import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Course } from '../models/course.model';
import { UpdateCourseFeeRequest } from '../models/update-course-fee-request.model';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  updateCourseFee(courseId: number, payload: UpdateCourseFeeRequest): Observable<Course> {
    return this.http.patch<Course>(`${this.baseUrl}/courses/${courseId}`, payload);
  }
}
