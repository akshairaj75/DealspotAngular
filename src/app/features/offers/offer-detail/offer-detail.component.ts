import { Component, inject, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OfferService } from '../../../core/services/offer.service';
import { SavedOfferService } from '../../../core/services/saved-offer.service';
import { StoreFollowService } from '../../../core/services/store-follow.service';
import { CouponService } from '../../../core/services/coupon.service';
import { StoreService } from '../../../core/services/store.service';
import { AuthService } from '../../../core/services/auth.service';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Offer, CouponCode, StoreBranch } from '../../../core/models';

@Component({
  selector: 'app-offer-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './offer-detail.component.html',
  styleUrls: ['./offer-detail.component.css']
})
export class OfferDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private offerService = inject(OfferService);
  private savedOfferService = inject(SavedOfferService);
  private storeFollowService = inject(StoreFollowService);
  private couponService = inject(CouponService);
  private storeService = inject(StoreService);
  private authService = inject(AuthService);
  translationService = inject(TranslationService);

  currentLang = this.translationService.currentLang;

  offer = signal<Offer | undefined>(undefined);
  coupon = signal<CouponCode | undefined>(undefined);
  branches = signal<StoreBranch[]>([]);
  
  isSaved = signal<boolean>(false);
  isFollowingStore = signal<boolean>(false);
  activeImage = signal<string>('');
  
  loading = true;
  couponCopied = false;
  couponRevealed = false;

  constructor() {
    // Monitor user login state changes to update follow/save flags
    effect(() => {
      const user = this.authService.currentUser();
      const currentOffer = this.offer();
      
      if (user && currentOffer) {
        this.savedOfferService.isSaved(user.id, currentOffer.id).subscribe(res => this.isSaved.set(res));
        this.storeFollowService.isFollowing(user.id, currentOffer.store_id).subscribe(res => this.isFollowingStore.set(res));
      } else {
        this.isSaved.set(false);
        this.isFollowingStore.set(false);
      }
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      if (id) {
        this.loadOfferDetails(id);
      }
    });
  }

  private loadOfferDetails(id: number): void {
    this.loading = true;
    this.offerService.getOfferById(id).subscribe({
      next: (data) => {
        if (!data) {
          this.loading = false;
          return;
        }
        this.offer.set(data);
        this.activeImage.set(data.images?.[0]?.image_url || data.product?.primary_image_url || '');

        // Fetch associated branch details
        this.storeService.getBranches(data.store_id).subscribe(b => this.branches.set(b));

        // Fetch store follow status and save status for logged-in user
        const user = this.authService.currentUser();
        if (user) {
          this.savedOfferService.isSaved(user.id, data.id).subscribe(res => this.isSaved.set(res));
          this.storeFollowService.isFollowing(user.id, data.store_id).subscribe(res => this.isFollowingStore.set(res));
        }

        // Fetch associated coupon
        this.couponService.getCoupons().subscribe(coupons => {
          const matched = coupons.find(c => c.offer_id === data.id);
          this.coupon.set(matched);
        });

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  toggleSave(): void {
    const user = this.authService.currentUser();
    const currentOffer = this.offer();
    if (!user || !currentOffer) {
      alert('Please login to save offers.');
      this.router.navigate(['/login']);
      return;
    }

    if (this.isSaved()) {
      this.savedOfferService.unsaveOffer(user.id, currentOffer.id).subscribe(() => this.isSaved.set(false));
    } else {
      this.savedOfferService.saveOffer(user.id, currentOffer.id).subscribe(() => this.isSaved.set(true));
    }
  }

  toggleFollowStore(): void {
    const user = this.authService.currentUser();
    const currentOffer = this.offer();
    if (!user || !currentOffer) {
      alert('Please login to follow stores.');
      this.router.navigate(['/login']);
      return;
    }

    if (this.isFollowingStore()) {
      this.storeFollowService.unfollowStore(user.id, currentOffer.store_id).subscribe(() => this.isFollowingStore.set(false));
    } else {
      this.storeFollowService.followStore(user.id, currentOffer.store_id).subscribe(() => this.isFollowingStore.set(true));
    }
  }

  revealCoupon(): void {
    this.couponRevealed = true;
  }

  copyCouponCode(code: string): void {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).then(() => {
        this.couponCopied = true;
        setTimeout(() => this.couponCopied = false, 2000);
      });
    } else {
      alert(`Coupon code: ${code}`);
    }
  }

  shareOffer(): void {
    const currentOffer = this.offer();
    if (!currentOffer) return;
    
    const shareUrl = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        alert('Offer link copied to clipboard!');
      });
    }
  }
}
