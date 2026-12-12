import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { PaymentRecord } from '../../core/models/payment-record.model';
import { Program } from '../../core/models/program.model';
import { StudentCourseLedger } from '../../core/models/student-course-ledger.model';
import { StudentDetailsResponse } from '../../core/models/student-details-response.model';
import { DhakaDateTimePipe, TakaPipe } from '../../core/pipes/date-format-pipes';
import { BranchContextService } from '../../core/services/branch-context.service';
import { PaymentService } from '../../core/services/payment.service';
import { ProgramService } from '../../core/services/program.service';
import { StudentService } from '../../core/services/student.service';
import { extractApiErrorMessage } from '../../core/utils/api-error.util';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { SkeletonBlockComponent } from '../../shared/components/skeleton-block.component';

export interface FlattenedPayment extends PaymentRecord {
  studentCourseId: number;
  courseCode: string;
  courseName: string;
}

@Component({
  selector: 'app-student-details',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AlertBannerComponent,
    EmptyStateComponent,
    IconComponent,
    SkeletonBlockComponent,
    TakaPipe,
    DhakaDateTimePipe,
  ],
  templateUrl: './student-details.component.html',
  styleUrl: './student-details.component.css',
})
export class StudentDetailsComponent {
  readonly studentId = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly studentService = inject(StudentService);
  private readonly programService = inject(ProgramService);
  private readonly paymentService = inject(PaymentService);
  protected readonly branchContext = inject(BranchContextService);

  readonly details = signal<StudentDetailsResponse | null>(null);
  readonly programs = signal<Program[]>([]);
  readonly loading = signal<boolean>(false);
  readonly submittingPayment = signal<boolean>(false);
  readonly reversingPaymentId = signal<number | null>(null);
  readonly pendingReversePaymentId = signal<number | null>(null);
  readonly reverseReasonNote = signal<string>('');

  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly paymentForm = this.fb.nonNullable.group({
    studentCourseId: [0, [Validators.required, Validators.min(1)]],
    amount: [0, [Validators.required, Validators.min(0.01)]],
  });

  readonly parsedStudentId = computed(() => {
    const id = Number(this.studentId());
    return Number.isInteger(id) && id > 0 ? id : null;
  });

  readonly selectedCourseForPayment = computed<StudentCourseLedger | null>(() => {
    const d = this.details();
    const scId = Number(this.paymentForm.controls.studentCourseId.value);
    return d?.courses.find((c) => c.studentCourseId === scId) ?? null;
  });

  readonly allPayments = computed<FlattenedPayment[]>(() => {
    const d = this.details();
    if (!d) {
      return [];
    }
    const list: FlattenedPayment[] = [];
    for (const course of d.courses) {
      for (const p of course.payments) {
        list.push({
          ...p,
          studentCourseId: course.studentCourseId,
          courseCode: course.courseCode,
          courseName: course.courseName,
        });
      }
    }
    return list.sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());
  });

  readonly branchName = computed(() => {
    const d = this.details();
    if (!d) {
      return '';
    }
    const found = this.branchContext.branches().find((b) => b.branchId === d.student.branchId);
    return found ? `${found.branchName} (${found.branchCode})` : `Branch #${d.student.branchId}`;
  });

  readonly programName = computed(() => {
    const d = this.details();
    if (!d) {
      return '';
    }
    const found = this.programs().find((p) => p.programId === d.student.programId);
    return found ? `${found.programName} (${found.programCode})` : `Program #${d.student.programId}`;
  });

  constructor() {
    effect(() => {
      const id = this.parsedStudentId();
      if (id !== null) {
        untracked(() => this.loadStudentLedger(id));
      } else {
        this.errorMessage.set('Invalid student ID. · সঠিক শিক্ষার্থী আইডি নয়।');
      }
    });
  }

  loadStudentLedger(explicitId?: number): void {
    const id = explicitId ?? this.parsedStudentId();
    if (id === null) {
      this.errorMessage.set('Invalid student ID. · সঠিক শিক্ষার্থী আইডি নয়।');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      details: this.studentService.getStudentById(id),
      programs: this.programService.getPrograms(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ details, programs }) => {
          this.details.set(details);
          this.programs.set(programs);
          this.syncDefaultCourseSelection(details);
        },
        error: (err) => {
          this.errorMessage.set(extractApiErrorMessage(err));
        },
      });
  }

  private syncDefaultCourseSelection(details: StudentDetailsResponse): void {
    const currentId = Number(this.paymentForm.controls.studentCourseId.value);
    const currentCourse = details.courses.find((c) => c.studentCourseId === currentId);
    if (currentCourse && currentCourse.due > 0) {
      return;
    }
    const firstWithDue = details.courses.find((c) => c.due > 0) ?? details.courses[0];
    if (firstWithDue) {
      this.paymentForm.controls.studentCourseId.setValue(firstWithDue.studentCourseId);
    }
  }

  fillFullDue(): void {
    const course = this.selectedCourseForPayment();
    if (course && course.due > 0) {
      this.paymentForm.controls.amount.setValue(course.due);
    }
  }

  submitPayment(): void {
    if (this.submittingPayment()) {
      return;
    }

    const id = this.parsedStudentId();
    const d = this.details();
    if (id === null || !d) {
      return;
    }

    this.paymentForm.markAllAsTouched();
    if (this.paymentForm.invalid) {
      this.errorMessage.set(
        'Select a course and enter a valid payment amount greater than 0. · কোর্স বাছুন এবং ০-এর বেশি টাকা লিখুন।'
      );
      return;
    }

    const raw = this.paymentForm.getRawValue();
    const studentCourseId = Number(raw.studentCourseId);
    const amount = Number(raw.amount);

    if (Math.round(amount * 100) !== amount * 100) {
      this.errorMessage.set(
        'Payment amount may have at most 2 decimal places. · টাকার অঙ্কে দশমিকের পর সর্বোচ্চ ২ ঘর হতে পারবে।'
      );
      return;
    }

    const course = d.courses.find((c) => c.studentCourseId === studentCourseId);
    if (!course) {
      this.errorMessage.set('Selected course enrollment not found. · কোর্স পাওয়া যায়নি।');
      return;
    }

    if (amount > course.due) {
      this.errorMessage.set(
        `Payment amount (৳ ${amount}) cannot exceed remaining due (৳ ${course.due}) for ${course.courseName}. · বকেয়া ৳ ${course.due}-এর বেশি টাকা নেওয়া যাবে না।`
      );
      return;
    }

    this.submittingPayment.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.paymentService
      .receivePayment(id, { studentCourseId, amount })
      .pipe(finalize(() => this.submittingPayment.set(false)))
      .subscribe({
        next: (res) => {
          this.paymentForm.controls.amount.setValue(0);
          this.successMessage.set(
            `Payment #${res.paymentId} of ৳ ${res.paidAmount} received. Remaining course due: ৳ ${res.dueAfterPayment}. · টাকা জমা নেওয়া হয়েছে।`
          );
          this.loadStudentLedger();
        },
        error: (err) => {
          this.errorMessage.set(extractApiErrorMessage(err));
          this.loadStudentLedger();
        },
      });
  }

  requestReverse(paymentId: number): void {
    this.pendingReversePaymentId.set(paymentId);
    this.reverseReasonNote.set('');
    this.errorMessage.set(null);
  }

  cancelReverse(): void {
    this.pendingReversePaymentId.set(null);
    this.reverseReasonNote.set('');
  }

  confirmReverse(paymentId: number): void {
    if (this.reversingPaymentId() !== null) {
      return;
    }

    if (this.reverseReasonNote().trim().length === 0) {
      this.errorMessage.set('Please enter a reason before reversing this payment. · রিভার্স করার আগে কারণ লিখুন।');
      return;
    }

    this.reversingPaymentId.set(paymentId);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.paymentService
      .reversePayment(paymentId)
      .pipe(finalize(() => this.reversingPaymentId.set(null)))
      .subscribe({
        next: (res) => {
          this.pendingReversePaymentId.set(null);
          this.reverseReasonNote.set('');
          this.successMessage.set(
            `Payment #${res.paymentId} (৳ ${res.paidAmount}) has been reversed. · পেমেন্টটি রিভার্স করা হয়েছে।`
          );
          this.loadStudentLedger();
        },
        error: (err) => {
          this.pendingReversePaymentId.set(null);
          this.errorMessage.set(extractApiErrorMessage(err));
          this.loadStudentLedger();
        },
      });
  }
}
