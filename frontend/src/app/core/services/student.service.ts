import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateStudentRequest } from '../models/create-student-request.model';
import { CreateStudentResponse } from '../models/create-student-response.model';
import { StudentDetailsResponse } from '../models/student-details-response.model';
import { StudentSummary } from '../models/student-summary.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  createStudent(payload: CreateStudentRequest): Observable<CreateStudentResponse> {
    return this.http.post<CreateStudentResponse>(`${this.baseUrl}/students`, payload);
  }

  getStudents(): Observable<StudentSummary[]> {
    return this.http.get<StudentSummary[]>(`${this.baseUrl}/students`);
  }

  getStudentById(studentId: number): Observable<StudentDetailsResponse> {
    return this.http.get<StudentDetailsResponse>(`${this.baseUrl}/students/${studentId}`);
  }
}
