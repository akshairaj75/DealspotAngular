import { Component, inject, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StoreService } from '../../../core/services/store.service';
import { OfferService } from '../../../core/services/offer.service';
import { FlyerService } from '../../../core/services/flyer.service';
import { StoreFollowService } from '../../../core/services/store-follow.service';
import { AuthService } from '../../../core/services/auth.service';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Store, Offer, Flyer, StoreBranch } from '../../../core/models';

type StoreTab = 'offers' | 'flyers' | 'branches';

@Component({
  selector: 'app-store-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './store-detail.component.html',
  styleUrls: ['./store-detail.component.css']
})
export class StoreDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private storeService = inject(StoreService);
  private offerService = inject(OfferService);
  private flyerService = inject(FlyerService);
  private followService = inject(StoreFollowService);
  private authService = inject(AuthService);
  translationService = inject(TranslationService);

  currentLang = this.translationService.currentLang;

  store = signal<Store | undefined>(undefined);
  offers = signal<Offer[]>([]);
  flyers = signal<Flyer[]>([]);
  branches = signal<StoreBranch[]>([]);
  
  isFollowing = signal<boolean>(false);
  activeTab = signal<StoreTab>('offers');
  loading = true;

  constructor() {
    // Monitor user login state to sync follow button
    effect(() => {
      const user = this.authService.currentUser();
      const currentStore = this.store();
      if (user && currentStore) {
        this.followService.isFollowing(user.id, currentStore.id).subscribe(res => this.isFollowing.set(res));
      } else {
        this.isFollowing.set(false);
      }
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      if (id) {
        this.loadStoreDetails(id);
      }
    });
  }

  private loadStoreDetails(id: number): void {
    this.loading = true;
    this.storeService.getStoreById(id).subscribe({
      next: (storeData) => {
        if (!storeData) {
          this.loading = false;
          return;
        }
        this.store.set(storeData);

        // Fetch followed status
        const user = this.authService.currentUser();
        if (user) {
          this.followService.isFollowing(user.id, storeData.id).subscribe(res => this.isFollowing.set(res));
        }

        // Fetch store offers
        this.offerService.getOffers({ storeId: storeData.id }).subscribe(o => this.offers.set(o));

        // Fetch store flyers
        this.flyerService.getFlyers().subscribe(all => {
          const matched = all.filter(f => f.store_id === storeData.id);
          this.flyers.set(matched);
        });

        // Fetch store branches
        this.storeService.getBranches(storeData.id).subscribe(b => this.branches.set(b));

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  toggleFollow(): void {
    const user = this.authService.currentUser();
    const currentStore = this.store();
    if (!user || !currentStore) {
      alert('Please login to follow stores.');
      return;
    }

    if (this.isFollowing()) {
      this.followService.unfollowStore(user.id, currentStore.id).subscribe(() => this.isFollowing.set(false));
    } else {
      this.followService.followStore(user.id, currentStore.id).subscribe(() => this.isFollowing.set(true));
    }
  }

  switchTab(tab: StoreTab): void {
    this.activeTab.set(tab);
  }
}
