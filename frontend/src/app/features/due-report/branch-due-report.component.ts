import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { Program } from '../../core/models/program.model';
import { StudentSummary } from '../../core/models/student-summary.model';
import { TakaPipe } from '../../core/pipes/date-format-pipes';
import { BranchContextService } from '../../core/services/branch-context.service';
import { ProgramService } from '../../core/services/program.service';
import { StudentService } from '../../core/services/student.service';
import { extractApiErrorMessage } from '../../core/utils/api-error.util';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { SkeletonBlockComponent } from '../../shared/components/skeleton-block.component';

export interface ProgramDueRow {
  programId: number;
  programCode: string;
  programName: string;
  studentCount: number;
  studentsWithDue: number;
  totalFee: number;
  totalPaid: number;
  totalDue: number;
  students: StudentSummary[];
}

@Component({
  selector: 'app-branch-due-report',
  standalone: true,
  imports: [
    RouterLink,
    AlertBannerComponent,
    EmptyStateComponent,
    IconComponent,
    SkeletonBlockComponent,
    TakaPipe,
  ],
  templateUrl: './branch-due-report.component.html',
  styleUrl: './branch-due-report.component.css',
})
export class BranchDueReportComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly programService = inject(ProgramService);
  protected readonly branchContext = inject(BranchContextService);

  readonly branchId = signal<number | null>(null);
  readonly students = signal<StudentSummary[]>([]);
  readonly programs = signal<Program[]>([]);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly expandedProgramId = signal<number | null>(null);

  readonly programLookup = computed(() => {
    const map = new Map<number, Program>();
    for (const p of this.programs()) {
      map.set(p.programId, p);
    }
    return map;
  });

  readonly branchStudents = computed(() => {
    const bId = this.branchId();
    if (!bId) {
      return [];
    }
    return this.students().filter((s) => s.branchId === bId);
  });

  readonly programDueRows = computed<ProgramDueRow[]>(() => {
    const progMap = this.programLookup();
    const groups = new Map<number, ProgramDueRow>();

    for (const student of this.branchStudents()) {
      const prog = progMap.get(student.programId);
      let row = groups.get(student.programId);
      if (!row) {
        row = {
          programId: student.programId,
          programCode: prog?.programCode ?? `PRG-${student.programId}`,
          programName: prog?.programName ?? `Program #${student.programId}`,
          studentCount: 0,
          studentsWithDue: 0,
          totalFee: 0,
          totalPaid: 0,
          totalDue: 0,
          students: [],
        };
        groups.set(student.programId, row);
      }
      row.studentCount += 1;
      if (student.due > 0) {
        row.studentsWithDue += 1;
      }
      row.totalFee += student.totalFee;
      row.totalPaid += student.totalPaid;
      row.totalDue += student.due;
      row.students.push(student);
    }

    return Array.from(groups.values()).sort((a, b) => b.totalDue - a.totalDue);
  });

  readonly grandTotals = computed(() => {
    return this.programDueRows().reduce(
      (acc, r) => {
        acc.studentCount += r.studentCount;
        acc.studentsWithDue += r.studentsWithDue;
        acc.totalFee += r.totalFee;
        acc.totalPaid += r.totalPaid;
        acc.totalDue += r.totalDue;
        return acc;
      },
      { studentCount: 0, studentsWithDue: 0, totalFee: 0, totalPaid: 0, totalDue: 0 }
    );
  });

  constructor() {
    effect(() => {
      const active = this.branchContext.selectedBranch();
      if (active && this.branchId() === null) {
        this.branchId.set(active.branchId);
      }
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      students: this.studentService.getStudents(),
      programs: this.programService.getPrograms(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ students, programs }) => {
          this.students.set(students);
          this.programs.set(programs);
        },
        error: (err) => {
          this.errorMessage.set(extractApiErrorMessage(err));
        },
      });
  }

  onBranchSelect(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);
    this.branchId.set(Number.isInteger(id) && id > 0 ? id : null);
    this.expandedProgramId.set(null);
  }

  toggleProgramStudents(programId: number): void {
    this.expandedProgramId.update((current) => (current === programId ? null : programId));
  }
}
