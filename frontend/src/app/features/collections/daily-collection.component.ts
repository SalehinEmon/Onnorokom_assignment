import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { BranchCollectionsResponse } from '../../core/models/branch-collections-response.model';
import { DhakaDateTimePipe, TakaPipe } from '../../core/pipes/date-format-pipes';
import { BranchContextService } from '../../core/services/branch-context.service';
import { BranchService } from '../../core/services/branch.service';
import { extractApiErrorMessage } from '../../core/utils/api-error.util';
import { getTodayInDhaka } from '../../core/utils/dhaka-date.util';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { IconComponent } from '../../shared/components/icon.component';
import { SkeletonBlockComponent } from '../../shared/components/skeleton-block.component';

@Component({
  selector: 'app-daily-collection',
  standalone: true,
  imports: [
    RouterLink,
    AlertBannerComponent,
    EmptyStateComponent,
    IconComponent,
    SkeletonBlockComponent,
    TakaPipe,
    DhakaDateTimePipe,
  ],
  templateUrl: './daily-collection.component.html',
  styleUrl: './daily-collection.component.css',
})
export class DailyCollectionComponent {
  private readonly branchService = inject(BranchService);
  protected readonly branchContext = inject(BranchContextService);

  readonly branchId = signal<number | null>(null);
  readonly selectedDate = signal<string>(getTodayInDhaka());
  readonly report = signal<BranchCollectionsResponse | null>(null);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly grossPayments = computed(() => {
    const entries = this.report()?.collections ?? [];
    return entries.filter((e) => e.amount > 0).reduce((sum, e) => sum + e.amount, 0);
  });

  readonly totalReversals = computed(() => {
    const entries = this.report()?.collections ?? [];
    return entries.filter((e) => e.amount < 0).reduce((sum, e) => sum + Math.abs(e.amount), 0);
  });

  constructor() {
    effect(() => {
      const active = this.branchContext.selectedBranch();
      if (active && this.branchId() === null) {
        this.branchId.set(active.branchId);
      }
    });

    effect(() => {
      const bId = this.branchId();
      const date = this.selectedDate();
      if (bId && date) {
        this.loadCollections(bId, date);
      }
    });
  }

  onBranchSelect(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    this.branchId.set(Number.isInteger(value) && value > 0 ? value : null);
  }

  onDateChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (value) {
      this.selectedDate.set(value);
    }
  }

  refresh(): void {
    const bId = this.branchId();
    const date = this.selectedDate();
    if (bId && date) {
      this.loadCollections(bId, date);
    }
  }

  private loadCollections(branchId: number, date: string): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.branchService
      .getBranchCollections(branchId, date)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (res) => {
          this.report.set(res);
        },
        error: (err) => {
          this.report.set(null);
          this.errorMessage.set(extractApiErrorMessage(err));
        },
      });
  }
}
