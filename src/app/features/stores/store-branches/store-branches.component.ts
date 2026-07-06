import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StoreService } from '../../../core/services/store.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Store, StoreBranch } from '../../../core/models';

@Component({
  selector: 'app-store-branches',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  template: `
    <div class="spinner-container" *ngIf="loading">
      <div class="spinner"></div>
    </div>

    <div class="branches-page-container" *ngIf="!loading && store()">
      <div class="branches-header">
        <a [routerLink]="['/stores', store()?.id]" class="btn-outline btn btn-back">
          <span class="material-icons-round">arrow_back</span>
          <span>Back to Store</span>
        </a>
        <h1 class="page-title">{{ store() | translate:'name' }} — {{ store()?.city?.name_en }} Branches</h1>
        <p class="page-subtitle">Find hours of operation and GPS directions for store outlets near you</p>
      </div>

      <div class="grid-branches" style="margin-top: 30px;">
        <div class="branch-card card" *ngFor="let b of branches()">
          <div class="branch-header">
            <span class="material-icons-round branch-icon">place</span>
            <div class="branch-titles">
              <h3 class="branch-name">{{ b.branch_name }}</h3>
              <p class="branch-coords">Lat: {{ b.latitude }}, Long: {{ b.longitude }}</p>
            </div>
          </div>
          <div class="branch-body">
            <div class="branch-info-row">
              <span class="material-icons-round text-muted">schedule</span>
              <span>Open Hours: {{ b.open_time.slice(0, 5) }} - {{ b.close_time.slice(0, 5) }}</span>
            </div>
            <div class="branch-info-row">
              <span class="material-icons-round text-muted">check_circle</span>
              <span class="text-success">Active Branch Location</span>
            </div>
          </div>
          <div class="branch-footer">
            <a 
              [href]="'https://www.google.com/maps/search/?api=1&query=' + b.latitude + ',' + b.longitude" 
              target="_blank"
              class="btn btn-outline w-full"
            >
              <span class="material-icons-round">map</span>
              <span>Open Google Maps</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .branches-page-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .branches-header {
      border-bottom: 1px solid var(--border);
      padding-bottom: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .btn-back {
      align-self: flex-start;
      padding: 6px 12px;
      font-size: 12px;
    }
    .page-title {
      font-size: 24px;
      font-weight: 800;
      color: var(--text-primary);
    }
    .page-subtitle {
      font-size: 14px;
      color: var(--text-secondary);
    }
    .grid-branches {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
    }
    .branch-card {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .branch-header {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      border: none;
      padding-bottom: 0;
    }
    .branch-icon {
      font-size: 28px;
      color: var(--primary);
      margin-top: 2px;
    }
    .branch-name {
      font-size: 15px;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1.3;
    }
    .branch-coords {
      font-size: 11px;
      color: var(--text-muted);
      font-weight: 500;
    }
    .branch-body {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 13px;
      color: var(--text-secondary);
      font-weight: 600;
    }
    .branch-info-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .branch-info-row span:first-child {
      font-size: 18px;
    }
    .branch-footer {
      margin-top: auto;
      border-top: 1px solid var(--border);
      padding-top: 12px;
    }
    .text-success {
      color: var(--primary);
    }
    .w-full {
      width: 100%;
    }
  `]
})
export class StoreBranchesComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private storeService = inject(StoreService);

  store = signal<Store | undefined>(undefined);
  branches = signal<StoreBranch[]>([]);
  loading = true;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      if (id) {
        this.storeService.getStoreById(id).subscribe(s => this.store.set(s));
        this.storeService.getBranches(id).subscribe({
          next: (b) => {
            this.branches.set(b);
            this.loading = false;
          },
          error: () => {
            this.loading = false;
          }
        });
      }
    });
  }
}
