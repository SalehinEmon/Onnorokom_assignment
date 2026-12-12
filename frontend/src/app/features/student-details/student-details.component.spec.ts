import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { StudentDetailsComponent } from './student-details.component';

describe('StudentDetailsComponent', () => {
  let httpMock: HttpTestingController;

  const mockDetails = {
    student: {
      studentId: 10,
      studentName: 'Ayesha Rahman',
      email: 'ayesha@example.com',
      phone: '01711111111',
      branchId: 1,
      programId: 1,
      createdAt: '2026-12-11T08:00:00Z',
    },
    totalFee: 5000,
    totalPaid: 1000,
    due: 4000,
    courses: [
      {
        studentCourseId: 101,
        courseId: 5,
        courseCode: 'BE-101',
        courseName: 'Backend',
        feeAtEnrollment: 5000,
        enrolledAt: '2026-12-11T08:00:00Z',
        paid: 1000,
        due: 4000,
        payments: [
          {
            paymentId: 90,
            paidAmount: 1000,
            paidAt: '2026-12-11T09:00:00Z',
            isReversed: false,
            reversedAt: null,
          },
        ],
      },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentDetailsComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function setupLoadedComponent() {
    const fixture = TestBed.createComponent(StudentDetailsComponent);
    fixture.componentRef.setInput('studentId', '10');
    fixture.detectChanges();

    httpMock.expectOne((r) => r.url.endsWith('/students/10')).flush(mockDetails);
    httpMock.expectOne((r) => r.url.endsWith('/programs')).flush([]);
    fixture.detectChanges();
    return fixture;
  }

  it('prevents over-due payment client-side without issuing HTTP request', () => {
    const fixture = setupLoadedComponent();
    const cmp = fixture.componentInstance;

    cmp.paymentForm.setValue({ studentCourseId: 101, amount: 4500 });
    cmp.submitPayment();

    httpMock.expectNone((r) => r.url.endsWith('/students/10/payments'));
    expect(cmp.errorMessage()).toContain('cannot exceed remaining due');
  });

  it('guards against rapid double-click on Receive Payment', () => {
    const fixture = setupLoadedComponent();
    const cmp = fixture.componentInstance;

    cmp.paymentForm.setValue({ studentCourseId: 101, amount: 1500 });
    cmp.submitPayment();
    cmp.submitPayment(); // Rapid second click while first is in flight

    const paymentReqs = httpMock.match((r) => r.method === 'POST' && r.url.endsWith('/students/10/payments'));
    expect(paymentReqs.length).toBe(1);

    paymentReqs[0].flush({
      paymentId: 91,
      studentId: 10,
      studentCourseId: 101,
      paidAmount: 1500,
      paidAt: '2026-12-11T10:00:00Z',
      dueAfterPayment: 2500,
    });

    // Reload triggered after payment succeeds
    httpMock.expectOne((r) => r.url.endsWith('/students/10')).flush(mockDetails);
    httpMock.expectOne((r) => r.url.endsWith('/programs')).flush([]);
  });

  it('requires a reason and guards against rapid double-click on Reverse', () => {
    const fixture = setupLoadedComponent();
    const cmp = fixture.componentInstance;

    cmp.requestReverse(90);
    cmp.confirmReverse(90); // Empty reason should be blocked
    httpMock.expectNone((r) => r.url.endsWith('/payments/90/reversal'));
    expect(cmp.errorMessage()).toContain('enter a reason');

    cmp.reverseReasonNote.set('Wrong student entry');
    cmp.confirmReverse(90);
    cmp.confirmReverse(90); // Rapid second click while first is in flight

    const reverseReqs = httpMock.match((r) => r.method === 'POST' && r.url.endsWith('/payments/90/reversal'));
    expect(reverseReqs.length).toBe(1);

    reverseReqs[0].flush({
      paymentId: 90,
      paidAmount: 1000,
      isReversed: true,
      reversedAt: '2026-12-11T11:00:00Z',
    });

    httpMock.expectOne((r) => r.url.endsWith('/students/10')).flush(mockDetails);
    httpMock.expectOne((r) => r.url.endsWith('/programs')).flush([]);
  });
});
