import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiClientService } from './api-client.service';

describe('ApiClientService', () => {
  let service: ApiClientService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApiClientService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('calls GET /branches/{branchId}/collections with date query parameter', () => {
    service.getBranchCollections(2, '2026-12-11').subscribe();

    const req = httpMock.expectOne(
      (r) => r.method === 'GET' && r.url === `${service.baseUrl}/branches/2/collections` && r.params.get('date') === '2026-12-11'
    );
    req.flush({ branchId: 2, date: '2026-12-11', totalCollection: 0, collections: [] });
  });

  it('calls POST /payments/{paymentId}/reversal with null body', () => {
    service.reversePayment(42).subscribe();

    const req = httpMock.expectOne(`${service.baseUrl}/payments/42/reversal`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull();
    req.flush({ paymentId: 42, paidAmount: 500, isReversed: true, reversedAt: '2026-12-11T10:00:00Z' });
  });

  it('calls PATCH /courses/{courseId} with courseFee payload', () => {
    service.updateCourseFee(7, { courseFee: 3500 }).subscribe();

    const req = httpMock.expectOne(`${service.baseUrl}/courses/7`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ courseFee: 3500 });
    req.flush({ courseId: 7, courseCode: 'FE-101', courseName: 'Frontend', courseFee: 3500 });
  });
});
