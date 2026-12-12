import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CourseService } from './course.service';

describe('CourseService', () => {
  let service: CourseService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CourseService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('calls PATCH /courses/{courseId} with courseFee payload', () => {
    service.updateCourseFee(7, { courseFee: 3500 }).subscribe();

    const req = httpMock.expectOne(`${service.baseUrl}/courses/7`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ courseFee: 3500 });
    req.flush({ courseId: 7, courseCode: 'FE-101', courseName: 'Frontend', courseFee: 3500 });
  });
});
