import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent, IconName } from './icon.component';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <div class="empty-box">
      <div class="empty-icon-ring">
        <app-icon [name]="icon()" [size]="26" />
      </div>
      <h3 class="empty-title">{{ title() }}</h3>
      <p class="empty-desc">{{ description() }}</p>
      @if (actionLabel() && actionRoute()) {
        <a [routerLink]="actionRoute()" class="btn btn-primary btn-sm">
          {{ actionLabel() }}
        </a>
      } @else if (actionLabel()) {
        <button type="button" class="btn btn-primary btn-sm" (click)="actionClicked.emit()">
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
  styles: `
    .empty-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 36px 20px;
      border: 1px dashed var(--color-border-strong);
      border-radius: var(--radius);
      background: var(--color-surface-muted);
      gap: 10px;
    }
    .empty-icon-ring {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: var(--color-primary-soft);
      color: var(--color-primary);
      border: 1px solid rgba(0, 86, 145, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .empty-title {
      margin: 4px 0 0;
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--color-text);
    }
    .empty-desc {
      margin: 0 0 6px;
      font-size: 0.9rem;
      color: var(--color-text-muted);
      max-width: 54ch;
    }
  `,
})
export class EmptyStateComponent {
  readonly icon = input<IconName>('network');
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly actionLabel = input<string | null>(null);
  readonly actionRoute = input<string | unknown[] | null>(null);
  readonly actionClicked = output<void>();
}
