import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SavedOfferService } from '../../../core/services/saved-offer.service';
import { AuthService } from '../../../core/services/auth.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { SavedOffer } from '../../../core/models';

@Component({
  selector: 'app-saved-offers',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  template: `
    <div class="saved-offers-container">
      <div class="saved-header">
        <h1 class="page-title">Saved Offers</h1>
        <p class="page-subtitle">Manage and track your bookmarked discounts and promotions</p>
      </div>

      <div class="spinner-container" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <div class="empty-state" *ngIf="!loading && savedOffers().length === 0">
        <span class="material-icons-round empty-state-icon">bookmark_border</span>
        <h3 class="empty-state-title">No saved offers</h3>
        <p class="empty-state-desc">You haven't bookmarked any deals yet. Browse offers and click the bookmark icon to save them here.</p>
        <a routerLink="/offers" class="btn btn-primary">Find Offers</a>
      </div>

      <div class="grid-cards" *ngIf="!loading && savedOffers().length > 0">
        <div class="offer-grid-card card" *ngFor="let s of savedOffers()">
          <span class="badge badge-discount discount-badge-float">-{{ s.offer?.discount_pct }}%</span>
          
          <div class="offer-card-image">
            <img [src]="s.offer?.product?.primary_image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=60'" alt="offer image">
            <button class="save-btn-float saved" (click)="unsave(s.offer_id, $event)">
              <span class="material-icons-round">bookmark</span>
            </button>
          </div>

          <div class="offer-card-body">
            <a [routerLink]="['/stores', s.offer?.store_id]" class="store-badge-row">
              <img [src]="s.offer?.store?.logo_url" class="mini-store-logo">
              <span>{{ s.offer?.store | translate:'name' }}</span>
            </a>
            <h3 class="offer-title-main">
              <a [routerLink]="['/offers', s.offer_id]">{{ s.offer | translate:'title' }}</a>
            </h3>
            <div class="price-row">
              <span class="offer-price">{{ s.offer?.offer_price }} SAR</span>
              <span class="original-price">{{ s.offer?.original_price }} SAR</span>
            </div>
            <div class="offer-card-footer">
              <span class="valid-date">Saved on: {{ s.saved_at.slice(0, 10) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .saved-offers-container {
      display: flex;
      flex-direction: column;
      gap: 30px;
    }
    .saved-header {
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
    .w-full {
      width: 100%;
    }
  `]
})
export class SavedOffersComponent implements OnInit {
  private savedOfferService = inject(SavedOfferService);
  private authService = inject(AuthService);

  savedOffers = signal<SavedOffer[]>([]);
  loading = true;

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.savedOfferService.getSavedOffers(user.id).subscribe({
        next: (data) => {
          this.savedOffers.set(data);
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  unsave(offerId: number, event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    const user = this.authService.currentUser();
    if (user) {
      this.savedOfferService.unsaveOffer(user.id, offerId).subscribe(() => {
        this.savedOffers.update(list => list.filter(s => s.offer_id !== offerId));
      });
    }
  }
}

