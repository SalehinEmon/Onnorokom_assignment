import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BranchCollectionsResponse } from '../models/branch-collections-response.model';
import { Branch } from '../models/branch.model';
import { CreateBranchRequest } from '../models/create-branch-request.model';

@Injectable({ providedIn: 'root' })
export class BranchService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = environment.apiBaseUrl;

  getBranches(): Observable<Branch[]> {
    return this.http.get<Branch[]>(`${this.baseUrl}/branches`);
  }

  createBranch(payload: CreateBranchRequest): Observable<Branch> {
    return this.http.post<Branch>(`${this.baseUrl}/branches`, payload);
  }

  getBranchCollections(branchId: number, date: string): Observable<BranchCollectionsResponse> {
    const params = new HttpParams().set('date', date);
    return this.http.get<BranchCollectionsResponse>(`${this.baseUrl}/branches/${branchId}/collections`, { params });
  }
}
