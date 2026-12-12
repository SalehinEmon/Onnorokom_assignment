import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton-block',
  standalone: true,
  template: `
    <div class="skeleton-stack" aria-busy="true" aria-label="Loading content">
      @for (row of rowIndices(); track row) {
        <div class="skeleton-row">
          <div class="skeleton skeleton-cell short"></div>
          <div class="skeleton skeleton-cell long"></div>
          <div class="skeleton skeleton-cell medium"></div>
          <div class="skeleton skeleton-cell short"></div>
        </div>
      }
    </div>
  `,
  styles: `
    .skeleton-stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 8px 0;
    }
    .skeleton-row {
      display: grid;
      grid-template-columns: 72px 2fr 1.2fr 100px;
      gap: 14px;
      align-items: center;
    }
    .skeleton-cell {
      height: 18px;
    }
    .skeleton-cell.short {
      height: 16px;
    }
    .skeleton-cell.long {
      height: 20px;
    }
    @media (max-width: 768px) {
      .skeleton-row {
        grid-template-columns: 1fr 1fr;
      }
    }
  `,
})
export class SkeletonBlockComponent {
  readonly rows = input<number>(4);
  readonly rowIndices = computed(() => Array.from({ length: this.rows() }, (_, i) => i));
}
