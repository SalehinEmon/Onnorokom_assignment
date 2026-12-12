import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { Course } from '../../core/models/course.model';
import { Program } from '../../core/models/program.model';
import { StudentDetailsResponse } from '../../core/models/student-details-response.model';
import { DhakaDateTimePipe, TakaPipe } from '../../core/pipes/date-format-pipes';
import { BranchContextService } from '../../core/services/branch-context.service';
import { ProgramService } from '../../core/services/program.service';
import { StudentService } from '../../core/services/student.service';
import { extractApiErrorMessage } from '../../core/utils/api-error.util';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';

@Component({
  selector: 'app-admission',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AlertBannerComponent,
    EmptyStateComponent,
    IconComponent,
    TakaPipe,
    DhakaDateTimePipe,
  ],
  templateUrl: './admission.component.html',
  styleUrl: './admission.component.css',
})
export class AdmissionComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly programService = inject(ProgramService);
  private readonly studentService = inject(StudentService);
  protected readonly branchContext = inject(BranchContextService);

  readonly programs = signal<Program[]>([]);
  readonly loadingPrograms = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly enrolledResult = signal<StudentDetailsResponse | null>(null);

  readonly selectedProgramId = signal<number | null>(null);
  readonly selectedCourseIds = signal<number[]>([]);

  readonly form = this.fb.nonNullable.group({
    studentName: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    phone: ['', [Validators.required, Validators.maxLength(30)]],
    branchId: [0, [Validators.required, Validators.min(1)]],
    programId: [0, [Validators.required, Validators.min(1)]],
  });

  readonly selectedProgram = computed<Program | null>(() => {
    const id = this.selectedProgramId();
    return this.programs().find((p) => p.programId === id) ?? null;
  });

  readonly availableCourses = computed<Course[]>(() => {
    return this.selectedProgram()?.courses ?? [];
  });

  readonly selectedCoursesSummary = computed(() => {
    const chosen = new Set(this.selectedCourseIds());
    const courses = this.availableCourses().filter((c) => chosen.has(c.courseId));
    const totalFee = courses.reduce((sum, c) => sum + c.courseFee, 0);
    return { courses, totalFee };
  });

  constructor() {
    effect(() => {
      const activeBranch = this.branchContext.selectedBranch();
      if (activeBranch && this.form.controls.branchId.value === 0) {
        this.form.controls.branchId.setValue(activeBranch.branchId);
      }
    });
  }

  ngOnInit(): void {
    this.loadPrograms();
  }

  loadPrograms(): void {
    this.loadingPrograms.set(true);
    this.programService
      .getPrograms()
      .pipe(finalize(() => this.loadingPrograms.set(false)))
      .subscribe({
        next: (list) => {
          this.programs.set(list);
        },
        error: (err) => {
          this.errorMessage.set(extractApiErrorMessage(err));
        },
      });
  }

  onProgramChange(event: Event): void {
    const programId = Number((event.target as HTMLSelectElement).value);
    const normalized = Number.isInteger(programId) && programId > 0 ? programId : null;
    this.selectedProgramId.set(normalized);

    const prog = this.programs().find((p) => p.programId === normalized);
    // Pre-select all courses of the chosen program by default for cashier speed.
    this.selectedCourseIds.set(prog ? prog.courses.map((c) => c.courseId) : []);
  }

  toggleCourse(courseId: number, checked: boolean): void {
    this.selectedCourseIds.update((ids) => {
      if (checked) {
        return ids.includes(courseId) ? ids : [...ids, courseId];
      }
      return ids.filter((id) => id !== courseId);
    });
  }

  selectAllCourses(): void {
    this.selectedCourseIds.set(this.availableCourses().map((c) => c.courseId));
  }

  clearCourses(): void {
    this.selectedCourseIds.set([]);
  }

  submit(): void {
    if (this.submitting()) {
      return;
    }

    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.errorMessage.set(
        'Please complete all required student, branch, and program fields. · শিক্ষার্থীর নাম, ইমেইল, মোবাইল, শাখা ও প্রোগ্রাম সঠিকভাবে দিন।'
      );
      return;
    }

    const courseIds = this.selectedCourseIds();
    if (courseIds.length === 0) {
      this.errorMessage.set('Select at least one course for enrollment. · অন্তত একটি কোর্স বেছে নিন।');
      return;
    }

    const raw = this.form.getRawValue();
    this.submitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.studentService
      .createStudent({
        studentName: raw.studentName.trim(),
        email: raw.email.trim(),
        phone: raw.phone.trim(),
        branchId: Number(raw.branchId),
        programId: Number(raw.programId),
        courseIds,
      })
      .pipe(
        switchMap((created) => this.studentService.getStudentById(created.studentId)),
        finalize(() => this.submitting.set(false))
      )
      .subscribe({
        next: (details) => {
          this.enrolledResult.set(details);
          this.successMessage.set(
            `Admission completed for "${details.student.studentName}" (ID #${details.student.studentId}). · ভর্তি সম্পন্ন হয়েছে।`
          );
          const currentBranchId = Number(raw.branchId);
          this.form.reset({
            studentName: '',
            email: '',
            phone: '',
            branchId: currentBranchId,
            programId: 0,
          });
          this.selectedProgramId.set(null);
          this.selectedCourseIds.set([]);
        },
        error: (err) => {
          this.errorMessage.set(extractApiErrorMessage(err));
        },
      });
  }
}
