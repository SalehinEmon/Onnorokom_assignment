import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Branch,
  BranchCollectionsResponse,
  Course,
  CreateBranchRequest,
  CreatePaymentRequest,
  CreatePaymentResponse,
  CreateProgramRequest,
  CreateProgramResponse,
  CreateStudentRequest,
  CreateStudentResponse,
  Program,
  ReversePaymentResponse,
  StudentDetailsResponse,
  StudentSummary,
  UpdateCourseFeeRequest,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  getBranches(): Observable<Branch[]> {
    return this.http.get<Branch[]>(`${this.baseUrl}/branches`);
  }

  createBranch(payload: CreateBranchRequest): Observable<Branch> {
    return this.http.post<Branch>(`${this.baseUrl}/branches`, payload);
  }

  getPrograms(): Observable<Program[]> {
    return this.http.get<Program[]>(`${this.baseUrl}/programs`);
  }

  createProgram(payload: CreateProgramRequest): Observable<CreateProgramResponse> {
    return this.http.post<CreateProgramResponse>(`${this.baseUrl}/programs`, payload);
  }

  updateCourseFee(courseId: number, payload: UpdateCourseFeeRequest): Observable<Course> {
    return this.http.patch<Course>(`${this.baseUrl}/courses/${courseId}`, payload);
  }

  createStudent(payload: CreateStudentRequest): Observable<CreateStudentResponse> {
    return this.http.post<CreateStudentResponse>(`${this.baseUrl}/students`, payload);
  }

  getStudents(): Observable<StudentSummary[]> {
    return this.http.get<StudentSummary[]>(`${this.baseUrl}/students`);
  }

  getStudentById(studentId: number): Observable<StudentDetailsResponse> {
    return this.http.get<StudentDetailsResponse>(`${this.baseUrl}/students/${studentId}`);
  }

  receivePayment(studentId: number, payload: CreatePaymentRequest): Observable<CreatePaymentResponse> {
    return this.http.post<CreatePaymentResponse>(`${this.baseUrl}/students/${studentId}/payments`, payload);
  }

  reversePayment(paymentId: number): Observable<ReversePaymentResponse> {
    return this.http.post<ReversePaymentResponse>(`${this.baseUrl}/payments/${paymentId}/reversal`, null);
  }

  getBranchCollections(branchId: number, date: string): Observable<BranchCollectionsResponse> {
    const params = new HttpParams().set('date', date);
    return this.http.get<BranchCollectionsResponse>(`${this.baseUrl}/branches/${branchId}/collections`, { params });
  }
}
