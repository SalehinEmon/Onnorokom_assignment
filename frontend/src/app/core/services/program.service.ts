import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateProgramRequest } from '../models/create-program-request.model';
import { CreateProgramResponse } from '../models/create-program-response.model';
import { Program } from '../models/program.model';

@Injectable({ providedIn: 'root' })
export class ProgramService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  getPrograms(): Observable<Program[]> {
    return this.http.get<Program[]>(`${this.baseUrl}/programs`);
  }

  createProgram(payload: CreateProgramRequest): Observable<CreateProgramResponse> {
    return this.http.post<CreateProgramResponse>(`${this.baseUrl}/programs`, payload);
  }
}
