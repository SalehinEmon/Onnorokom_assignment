import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ApiClientService } from './core/services/api-client.service';
import { BranchContextService } from './core/services/branch-context.service';
import { getTodayInDhaka } from './core/utils/dhaka-date.util';
import { AlertBannerComponent } from './shared/components/alert-banner.component';
import { IconComponent } from './shared/components/icon.component';
import { NetworkFlowBannerComponent } from './shared/components/network-flow-banner.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    AlertBannerComponent,
    IconComponent,
    NetworkFlowBannerComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly branchContext = inject(BranchContextService);
  protected readonly api = inject(ApiClientService);
  protected readonly todayDhaka = getTodayInDhaka();

  ngOnInit(): void {
    this.branchContext.loadBranches();
  }

  onBranchChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const id = Number(target.value);
    this.branchContext.setSelectedBranchId(Number.isInteger(id) && id > 0 ? id : null);
  }
}
