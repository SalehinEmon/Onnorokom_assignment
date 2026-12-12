import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of, tap } from 'rxjs';
import { Branch } from '../models/branch.model';
import { extractApiErrorMessage } from '../utils/api-error.util';
import { BranchService } from './branch.service';

const STORAGE_KEY = 'student_course_active_branch_id';

@Injectable({ providedIn: 'root' })
export class BranchContextService {
  private readonly branchService = inject(BranchService);

  readonly branches = signal<Branch[]>([]);
  readonly selectedBranchId = signal<number | null>(this.readStoredBranchId());
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly selectedBranch = computed<Branch | null>(() => {
    const id = this.selectedBranchId();
    const list = this.branches();
    if (list.length === 0) {
      return null;
    }
    return list.find((b) => b.branchId === id) ?? list[0];
  });

  loadBranches(): void {
    this.loading.set(true);
    this.error.set(null);

    this.branchService
      .getBranches()
      .pipe(
        tap((list) => {
          this.branches.set(list);
          if (list.length === 0) {
            this.setSelectedBranchId(null);
            return;
          }
          const current = this.selectedBranchId();
          const exists = current !== null && list.some((b) => b.branchId === current);
          if (!exists) {
            this.setSelectedBranchId(list[0].branchId);
          }
        }),
        catchError((err) => {
          this.error.set(extractApiErrorMessage(err));
          return of([]);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe();
  }

  setSelectedBranchId(branchId: number | null): void {
    this.selectedBranchId.set(branchId);
    this.writeStoredBranchId(branchId);
  }

  private readStoredBranchId(): number | null {
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = Number(raw);
      return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  }

  private writeStoredBranchId(branchId: number | null): void {
    try {
      if (branchId === null) {
        globalThis.localStorage?.removeItem(STORAGE_KEY);
      } else {
        globalThis.localStorage?.setItem(STORAGE_KEY, String(branchId));
      }
    } catch {
      // Ignore storage failures in restricted browser contexts.
    }
  }
}
