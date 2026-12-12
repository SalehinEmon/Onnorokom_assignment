import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { Program } from '../../core/models/program.model';
import { StudentSummary } from '../../core/models/student-summary.model';
import { DhakaDatePipe, TakaPipe } from '../../core/pipes/date-format-pipes';
import { BranchContextService } from '../../core/services/branch-context.service';
import { ProgramService } from '../../core/services/program.service';
import { StudentService } from '../../core/services/student.service';
import { extractApiErrorMessage } from '../../core/utils/api-error.util';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { SkeletonBlockComponent } from '../../shared/components/skeleton-block.component';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [
    RouterLink,
    AlertBannerComponent,
    EmptyStateComponent,
    IconComponent,
    SkeletonBlockComponent,
    TakaPipe,
    DhakaDatePipe,
  ],
  templateUrl: './student-list.component.html',
  styleUrl: './student-list.component.css',
})
export class StudentListComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly programService = inject(ProgramService);
  protected readonly branchContext = inject(BranchContextService);

  readonly students = signal<StudentSummary[]>([]);
  readonly programs = signal<Program[]>([]);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly searchQuery = signal<string>('');
  readonly onlyActiveBranch = signal<boolean>(false);
  readonly onlyWithDue = signal<boolean>(false);

  readonly programLookup = computed(() => {
    const map = new Map<number, Program>();
    for (const p of this.programs()) {
      map.set(p.programId, p);
    }
    return map;
  });

  readonly branchLookup = computed(() => {
    const map = new Map<number, string>();
    for (const b of this.branchContext.branches()) {
      map.set(b.branchId, `${b.branchName} (${b.branchCode})`);
    }
    return map;
  });

  readonly filteredStudents = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const activeBranchId = this.branchContext.selectedBranch()?.branchId ?? null;
    const filterBranch = this.onlyActiveBranch() && activeBranchId !== null;
    const filterDue = this.onlyWithDue();

    return this.students().filter((s) => {
      if (filterBranch && s.branchId !== activeBranchId) {
        return false;
      }
      if (filterDue && s.due <= 0) {
        return false;
      }
      if (query) {
        const matchesName = s.studentName.toLowerCase().includes(query);
        const matchesPhone = s.phone.toLowerCase().includes(query);
        const matchesEmail = s.email.toLowerCase().includes(query);
        if (!matchesName && !matchesPhone && !matchesEmail) {
          return false;
        }
      }
      return true;
    });
  });

  readonly totals = computed(() => {
    const rows = this.filteredStudents();
    return rows.reduce(
      (acc, s) => {
        acc.totalFee += s.totalFee;
        acc.totalPaid += s.totalPaid;
        acc.totalDue += s.due;
        return acc;
      },
      { totalFee: 0, totalPaid: 0, totalDue: 0 }
    );
  });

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

  getProgramName(programId: number): string {
    const prog = this.programLookup().get(programId);
    return prog ? `${prog.programName}` : `Program #${programId}`;
  }

  getBranchName(branchId: number): string {
    return this.branchLookup().get(branchId) ?? `Branch #${branchId}`;
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }
}
