import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreatePaymentRequest } from '../models/create-payment-request.model';
import { CreatePaymentResponse } from '../models/create-payment-response.model';
import { ReversePaymentResponse } from '../models/reverse-payment-response.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  receivePayment(studentId: number, payload: CreatePaymentRequest): Observable<CreatePaymentResponse> {
    return this.http.post<CreatePaymentResponse>(`${this.baseUrl}/students/${studentId}/payments`, payload);
  }

  reversePayment(paymentId: number): Observable<ReversePaymentResponse> {
    return this.http.post<ReversePaymentResponse>(`${this.baseUrl}/payments/${paymentId}/reversal`, null);
  }
}
