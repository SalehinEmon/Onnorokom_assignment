import { Component, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-alert-banner',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (message()) {
      <div class="alert" [class]="'alert alert-' + variant()" role="alert">
        <div class="alert-content">
          <app-icon
            [name]="variant() === 'success' ? 'check' : variant() === 'info' ? 'info' : 'alert-circle'"
            [size]="18"
          />
          <span>{{ message() }}</span>
        </div>
        @if (dismissible()) {
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            (click)="dismissed.emit()"
            aria-label="Dismiss message"
          >
            <app-icon name="x" [size]="15" />
          </button>
        }
      </div>
    }
  `,
})
export class AlertBannerComponent {
  readonly message = input<string | null>(null);
  readonly variant = input<'error' | 'success' | 'warning' | 'info'>('error');
  readonly dismissible = input<boolean>(true);
  readonly dismissed = output<void>();
}
