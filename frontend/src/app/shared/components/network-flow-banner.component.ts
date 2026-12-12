import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Branch } from '../../core/models/branch.model';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-network-flow-banner',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  template: `
    <section class="topology-strip" aria-label="Ledger Topology Flow">
      <div class="topology-inner">
        <div class="topology-meta">
          <div class="topology-badge">
            <span class="pulse-indicator"></span>
            <span class="mono">LEDGER_MESH</span>
          </div>
          <div class="topology-branch">
            @if (activeBranch(); as b) {
              Active Node: <strong class="mono">{{ b.branchCode }}</strong> · {{ b.branchName }}
            } @else {
              Active Node: <span class="mono">UNASSIGNED</span>
            }
          </div>
        </div>

        <div class="topology-nodes">
          <a routerLink="/setup" routerLinkActive="node-active" class="topo-node">
            <span class="topo-icon"><app-icon name="sliders" [size]="15" /></span>
            <span>
              <span class="topo-title">01. Setup</span>
              <span class="topo-sub">Branch &amp; Catalog</span>
            </span>
          </a>

          <svg class="topo-edge" viewBox="0 0 44 16" aria-hidden="true">
            <line x1="2" y1="8" x2="42" y2="8" class="edge-base" />
            <line x1="2" y1="8" x2="42" y2="8" class="edge-flow" />
          </svg>

          <a routerLink="/admission" routerLinkActive="node-active" class="topo-node">
            <span class="topo-icon"><app-icon name="user-plus" [size]="15" /></span>
            <span>
              <span class="topo-title">02. Admission</span>
              <span class="topo-sub">ভর্তি ও ফি নির্ধারণ</span>
            </span>
          </a>

          <svg class="topo-edge" viewBox="0 0 44 16" aria-hidden="true">
            <line x1="2" y1="8" x2="42" y2="8" class="edge-base" />
            <line x1="2" y1="8" x2="42" y2="8" class="edge-flow edge-delay-1" />
          </svg>

          <a routerLink="/students" routerLinkActive="node-active" class="topo-node">
            <span class="topo-icon"><app-icon name="wallet" [size]="15" /></span>
            <span>
              <span class="topo-title">03. Ledger</span>
              <span class="topo-sub">টাকা ও রিভার্সাল</span>
            </span>
          </a>

          <svg class="topo-edge" viewBox="0 0 44 16" aria-hidden="true">
            <line x1="2" y1="8" x2="42" y2="8" class="edge-base" />
            <line x1="2" y1="8" x2="42" y2="8" class="edge-flow edge-delay-2" />
          </svg>

          <a routerLink="/collections" routerLinkActive="node-active" class="topo-node">
            <span class="topo-icon"><app-icon name="bar-chart" [size]="15" /></span>
            <span>
              <span class="topo-title">04. Cash Sync</span>
              <span class="topo-sub">দৈনিক কালেকশন</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .topology-strip {
      background: #2b3036;
      border-bottom: 1px solid #3f464e;
      color: #e2e8f0;
      padding: 10px 0;
    }
    .topology-inner {
      max-width: 1280px;
      margin: 0 auto;
      padding: 0 1.5rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .topology-meta {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      font-size: 0.82rem;
    }
    .topology-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 9px;
      border-radius: 4px;
      background: rgba(0, 212, 255, 0.1);
      border: 1px solid rgba(0, 212, 255, 0.3);
      color: #67e8f9;
      font-size: 0.74rem;
      font-weight: 600;
      letter-spacing: 0.04em;
    }
    .pulse-indicator {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #22c55e;
      box-shadow: 0 0 6px rgba(34, 197, 94, 0.8);
      animation: nodePulse 2s ease-in-out infinite;
    }
    @keyframes nodePulse {
      0%, 100% { opacity: 0.65; transform: scale(0.95); }
      50% { opacity: 1; transform: scale(1.15); }
    }
    .topology-branch {
      color: #cbd5e1;
    }
    .topology-nodes {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px;
    }
    .topo-node {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 10px;
      border-radius: 6px;
      border: 1px solid #444c56;
      background: #33383f;
      color: #e2e8f0;
      text-decoration: none;
      transition: border-color 200ms ease-out, background-color 200ms ease-out, transform 200ms ease-out;
    }
    .topo-node:hover {
      border-color: #38bdf8;
      background: #3a4149;
      text-decoration: none;
      transform: translateY(-1px);
    }
    .topo-node.node-active {
      border-color: #ffa500;
      background: rgba(255, 165, 0, 0.12);
    }
    .topo-icon {
      color: #67e8f9;
      display: inline-flex;
    }
    .topo-node.node-active .topo-icon {
      color: #ffa500;
    }
    .topo-title {
      display: block;
      font-size: 0.78rem;
      font-weight: 600;
      line-height: 1.2;
    }
    .topo-sub {
      display: block;
      font-size: 0.7rem;
      color: #aeb8c4;
      line-height: 1.2;
    }
    .topo-edge {
      width: 32px;
      height: 14px;
      flex-shrink: 0;
    }
    .edge-base {
      stroke: #4b5563;
      stroke-width: 1.5;
    }
    .edge-flow {
      stroke: #38bdf8;
      stroke-width: 2;
      stroke-dasharray: 6 10;
      animation: trafficFlow 1.8s linear infinite;
    }
    .edge-delay-1 {
      animation-delay: -0.6s;
    }
    .edge-delay-2 {
      animation-delay: -1.2s;
    }
    @keyframes trafficFlow {
      from { stroke-dashoffset: 32; }
      to { stroke-dashoffset: 0; }
    }
    @media (max-width: 820px) {
      .topo-edge {
        display: none;
      }
      .topology-nodes {
        gap: 8px;
      }
    }
  `,
})
export class NetworkFlowBannerComponent {
  readonly activeBranch = input<Branch | null>(null);
}
