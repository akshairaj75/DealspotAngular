import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StoreFollowService } from '../../../core/services/store-follow.service';
import { AuthService } from '../../../core/services/auth.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { StoreFollow } from '../../../core/models';

@Component({
  selector: 'app-followed-stores',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  template: `
    <div class="followed-stores-container">
      <div class="followed-header">
        <h1 class="page-title">Followed Stores</h1>
        <p class="page-subtitle">Quickly access active announcements and brochures from retailers you follow</p>
      </div>

      <div class="spinner-container" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <div class="empty-state" *ngIf="!loading && followedStores().length === 0">
        <span class="material-icons-round empty-state-icon">favorite_border</span>
        <h3 class="empty-state-title">No followed stores</h3>
        <p class="empty-state-desc">You are not following any stores yet. Follow retailers from the Directory to receive alerts when they publish new flyers.</p>
        <a routerLink="/stores" class="btn btn-primary">Find Stores</a>
      </div>

      <div class="grid-cards" *ngIf="!loading && followedStores().length > 0">
        <div class="store-grid-card card" *ngFor="let f of followedStores()">
          <div class="store-logo-panel" style="height: 120px; padding: 16px;">
            <img [src]="f.store?.logo_url" alt="store logo">
          </div>
          <div class="store-body-panel" style="padding: 16px;">
            <h3 class="store-title-main">
              <a [routerLink]="['/stores', f.store_id]">{{ f.store | translate:'name' }}</a>
            </h3>
            <p class="store-category-desc">{{ f.store?.category?.name_en || 'Retail Brand' }}</p>
            
            <div class="store-card-actions" style="margin-top: 14px; padding-top: 10px;">
              <button class="btn btn-outline w-full" (click)="unfollow(f.store_id)">
                <span class="material-icons-round">favorite</span>
                <span>Unfollow</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .followed-stores-container {
      display: flex;
      flex-direction: column;
      gap: 30px;
    }
    .followed-header {
      border-bottom: 1px solid var(--border);
      padding-bottom: 16px;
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
    .store-grid-card {
      display: flex;
      flex-direction: column;
    }
    .store-logo-panel {
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      border-bottom: 1px solid var(--border);
    }
    .store-logo-panel img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }
    .store-body-panel {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .store-title-main {
      font-size: 15px;
      font-weight: 800;
    }
    .store-category-desc {
      font-size: 11px;
      color: var(--text-muted);
    }
    .store-card-actions {
      border-top: 1px solid var(--border);
    }
    .w-full {
      width: 100%;
    }
  `]
})
export class FollowedStoresComponent implements OnInit {
  private followService = inject(StoreFollowService);
  private authService = inject(AuthService);

  followedStores = signal<StoreFollow[]>([]);
  loading = true;

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.followService.getFollowedStores(user.id).subscribe({
        next: (data) => {
          this.followedStores.set(data);
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  unfollow(storeId: number): void {
    const user = this.authService.currentUser();
    if (user) {
      this.followService.unfollowStore(user.id, storeId).subscribe(() => {
        this.followedStores.update(list => list.filter(f => f.store_id !== storeId));
      });
    }
  }
}

