import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { finalize } from 'rxjs';
import { Course } from '../../core/models/course.model';
import { CreateCourseRequest } from '../../core/models/create-course-request.model';
import { Program } from '../../core/models/program.model';
import { DhakaDateTimePipe, TakaPipe } from '../../core/pipes/date-format-pipes';
import { BranchContextService } from '../../core/services/branch-context.service';
import { BranchService } from '../../core/services/branch.service';
import { CourseService } from '../../core/services/course.service';
import { ProgramService } from '../../core/services/program.service';
import { extractApiErrorMessage } from '../../core/utils/api-error.util';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { SkeletonBlockComponent } from '../../shared/components/skeleton-block.component';

type CourseFormGroup = FormGroup<{
  courseCode: FormControl<string>;
  courseName: FormControl<string>;
  courseFee: FormControl<number>;
}>;

@Component({
  selector: 'app-setup',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    AlertBannerComponent,
    EmptyStateComponent,
    IconComponent,
    SkeletonBlockComponent,
    DhakaDateTimePipe,
    TakaPipe,
  ],
  templateUrl: './setup.component.html',
  styleUrl: './setup.component.css',
})
export class SetupComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly branchService = inject(BranchService);
  private readonly programService = inject(ProgramService);
  private readonly courseService = inject(CourseService);
  protected readonly branchContext = inject(BranchContextService);

  readonly programs = signal<Program[]>([]);
  readonly loadingPrograms = signal<boolean>(false);
  readonly submittingBranch = signal<boolean>(false);
  readonly submittingProgram = signal<boolean>(false);
  readonly updatingCourseId = signal<number | null>(null);

  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly programCourseMode = signal<'new' | 'existing'>('new');
  readonly selectedExistingCourseIds = signal<number[]>([]);
  readonly feeDrafts = signal<Record<number, number>>({});

  readonly uniqueExistingCourses = computed<Course[]>(() => {
    const map = new Map<number, Course>();
    for (const prog of this.programs()) {
      for (const course of prog.courses ?? []) {
        if (!map.has(course.courseId)) {
          map.set(course.courseId, course);
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.courseId - b.courseId);
  });

  readonly branchForm = this.fb.nonNullable.group({
    branchCode: ['', [Validators.required, Validators.maxLength(30)]],
    branchName: ['', [Validators.required, Validators.maxLength(150)]],
  });

  readonly programForm = this.fb.nonNullable.group({
    programCode: ['', [Validators.required, Validators.maxLength(30)]],
    programName: ['', [Validators.required, Validators.maxLength(150)]],
    courses: this.fb.array<CourseFormGroup>([this.createCourseRow()]),
  });

  get courseRows(): FormArray<CourseFormGroup> {
    return this.programForm.controls.courses;
  }

  ngOnInit(): void {
    this.loadPrograms();
  }

  private createCourseRow(): CourseFormGroup {
    return this.fb.nonNullable.group({
      courseCode: ['', [Validators.required, Validators.maxLength(30)]],
      courseName: ['', [Validators.required, Validators.maxLength(150)]],
      courseFee: [0, [Validators.required, Validators.min(0)]],
    });
  }

  addCourseRow(): void {
    this.courseRows.push(this.createCourseRow());
  }

  removeCourseRow(index: number): void {
    if (this.courseRows.length > 1) {
      this.courseRows.removeAt(index);
    }
  }

  setProgramMode(mode: 'new' | 'existing'): void {
    this.programCourseMode.set(mode);
    this.errorMessage.set(null);
  }

  toggleExistingCourse(courseId: number, checked: boolean): void {
    this.selectedExistingCourseIds.update((ids) => {
      if (checked) {
        return ids.includes(courseId) ? ids : [...ids, courseId];
      }
      return ids.filter((id) => id !== courseId);
    });
  }

  loadPrograms(): void {
    this.loadingPrograms.set(true);
    this.programService
      .getPrograms()
      .pipe(finalize(() => this.loadingPrograms.set(false)))
      .subscribe({
        next: (list) => {
          this.programs.set(list);
          const drafts: Record<number, number> = {};
          for (const program of list) {
            for (const c of program.courses ?? []) {
              drafts[c.courseId] = c.courseFee;
            }
          }
          this.feeDrafts.set(drafts);
        },
        error: (err) => {
          this.errorMessage.set(extractApiErrorMessage(err));
        },
      });
  }

  submitBranch(): void {
    if (this.submittingBranch()) {
      return;
    }
    this.branchForm.markAllAsTouched();
    if (this.branchForm.invalid) {
      this.errorMessage.set('Please fill in valid Branch Code and Branch Name. · অনুগ্রহ করে সঠিক শাখার কোড ও নাম দিন।');
      return;
    }

    const raw = this.branchForm.getRawValue();
    this.submittingBranch.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.branchService
      .createBranch({
        branchCode: raw.branchCode.trim(),
        branchName: raw.branchName.trim(),
      })
      .pipe(finalize(() => this.submittingBranch.set(false)))
      .subscribe({
        next: (created) => {
          this.branchForm.reset({ branchCode: '', branchName: '' });
          this.branchContext.loadBranches();
          this.successMessage.set(
            `Branch "${created.branchName}" (${created.branchCode}) created. · শাখা তৈরি হয়েছে।`
          );
        },
        error: (err) => {
          this.errorMessage.set(extractApiErrorMessage(err));
        },
      });
  }

  submitProgram(): void {
    if (this.submittingProgram()) {
      return;
    }

    this.programForm.controls.programCode.markAsTouched();
    this.programForm.controls.programName.markAsTouched();

    const mode = this.programCourseMode();
    if (this.programForm.controls.programCode.invalid || this.programForm.controls.programName.invalid) {
      this.errorMessage.set('Program Code and Program Name are required. · প্রোগ্রামের কোড ও নাম আবশ্যক।');
      return;
    }

    const programCode = this.programForm.controls.programCode.value.trim();
    const programName = this.programForm.controls.programName.value.trim();

    if (mode === 'new') {
      this.courseRows.markAllAsTouched();
      if (this.courseRows.invalid || this.courseRows.length === 0) {
        this.errorMessage.set(
          'Please complete all course fields with valid non-negative fees. · প্রতিটি কোর্সের সঠিক তথ্য ও ফি দিন।'
        );
        return;
      }

      const courses: CreateCourseRequest[] = this.courseRows.getRawValue().map((c) => ({
        courseCode: c.courseCode.trim(),
        courseName: c.courseName.trim(),
        courseFee: Number(c.courseFee),
      }));

      for (const c of courses) {
        if (Math.round(c.courseFee * 100) !== c.courseFee * 100) {
          this.errorMessage.set(
            'Course fee may have at most 2 decimal places. · কোর্স ফিতে দশমিকের পর সর্বোচ্চ ২ ঘর হতে পারবে।'
          );
          return;
        }
      }

      this.createProgramRequest({ programCode, programName, courses });
    } else {
      const courseIds = this.selectedExistingCourseIds();
      if (courseIds.length === 0) {
        this.errorMessage.set('Select at least one existing course. · অন্তত একটি কোর্স বেছে নিন।');
        return;
      }
      this.createProgramRequest({ programCode, programName, courseIds });
    }
  }

  private createProgramRequest(payload: {
    programCode: string;
    programName: string;
    courses?: CreateCourseRequest[];
    courseIds?: number[];
  }): void {
    this.submittingProgram.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.programService
      .createProgram(payload)
      .pipe(finalize(() => this.submittingProgram.set(false)))
      .subscribe({
        next: (created) => {
          this.programForm.controls.programCode.reset('');
          this.programForm.controls.programName.reset('');
          while (this.courseRows.length > 1) {
            this.courseRows.removeAt(this.courseRows.length - 1);
          }
          this.courseRows.at(0).reset({ courseCode: '', courseName: '', courseFee: 0 });
          this.selectedExistingCourseIds.set([]);
          this.loadPrograms();
          this.successMessage.set(
            `Program "${created.programName}" (${created.programCode}) created. · প্রোগ্রাম তৈরি হয়েছে।`
          );
        },
        error: (err) => {
          this.errorMessage.set(extractApiErrorMessage(err));
        },
      });
  }

  onFeeDraftChange(courseId: number, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.feeDrafts.update((drafts) => ({ ...drafts, [courseId]: value }));
  }

  updateCourseFee(course: Course): void {
    if (this.updatingCourseId() !== null) {
      return;
    }

    const nextFee = Number(this.feeDrafts()[course.courseId] ?? course.courseFee);
    if (Number.isNaN(nextFee) || nextFee < 0) {
      this.errorMessage.set('Course fee must be 0 or greater. · কোর্স ফি ০ বা তার বেশি হতে হবে।');
      return;
    }
    if (Math.round(nextFee * 100) !== nextFee * 100) {
      this.errorMessage.set('Course fee may have at most 2 decimal places. · দশমিকের পর সর্বোচ্চ ২ ঘর হতে পারবে।');
      return;
    }

    this.updatingCourseId.set(course.courseId);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.courseService
      .updateCourseFee(course.courseId, { courseFee: nextFee })
      .pipe(finalize(() => this.updatingCourseId.set(null)))
      .subscribe({
        next: (updated) => {
          this.loadPrograms();
          this.successMessage.set(
            `Updated fee for "${updated.courseName}" to ৳ ${updated.courseFee}. · কোর্সের ফি আপডেট হয়েছে।`
          );
        },
        error: (err) => {
          this.errorMessage.set(extractApiErrorMessage(err));
        },
      });
  }
}
