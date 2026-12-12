import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BranchService } from './branch.service';

describe('BranchService', () => {
  let service: BranchService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BranchService);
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
});
