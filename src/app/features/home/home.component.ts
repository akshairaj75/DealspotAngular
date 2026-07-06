import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OfferService } from '../../core/services/offer.service';
import { CategoryService } from '../../core/services/category.service';
import { CityService } from '../../core/services/city.service';
import { FlyerService } from '../../core/services/flyer.service';
import { SavedOfferService } from '../../core/services/saved-offer.service';
import { AuthService } from '../../core/services/auth.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { Offer, Category, Flyer } from '../../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  private offerService = inject(OfferService);
  private categoryService = inject(CategoryService);
  cityService = inject(CityService);
  private flyerService = inject(FlyerService);
  private savedOfferService = inject(SavedOfferService);
  private authService = inject(AuthService);

  categories = signal<Category[]>([]);
  featuredOffers = signal<Offer[]>([]);
  flashDeals = signal<Offer[]>([]);
  latestOffers = signal<Offer[]>([]);
  activeFlyers = signal<Flyer[]>([]);
  
  savedOfferIds = signal<number[]>([]);

  constructor() {
    // Load categories once
    this.categoryService.getCategories().subscribe(c => this.categories.set(c));

    // Monitor active city changes and refresh offers/flyers reactively
    effect(() => {
      const city = this.cityService.selectedCity();
      const cityId = city?.id;
      
      this.loadOffers(cityId);
      this.loadFlyers(cityId);
    });

    // Monitor login status to sync bookmarked offers
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.savedOfferService.getSavedOffers(user.id).subscribe(saves => {
          this.savedOfferIds.set(saves.map(s => s.offer_id));
        });
      } else {
        this.savedOfferIds.set([]);
      }
    });
  }

  private loadOffers(cityId?: number): void {
    // Featured Offers
    this.offerService.getOffers({ cityId, isFeatured: true }).subscribe(offers => {
      this.featuredOffers.set(offers);
    });

    // Flash Deals
    this.offerService.getOffers({ cityId, isFlash: true }).subscribe(offers => {
      this.flashDeals.set(offers);
    });

    // Latest Offers
    this.offerService.getOffers({ cityId }).subscribe(offers => {
      // Sort or filter
      this.latestOffers.set(offers.slice(0, 8));
    });
  }

  private loadFlyers(cityId?: number): void {
    this.flyerService.getFlyers(cityId).subscribe(flyers => {
      this.activeFlyers.set(flyers.slice(0, 4));
    });
  }

  toggleSaveOffer(offer: Offer, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    
    const user = this.authService.currentUser();
    if (!user) {
      alert('Please login to save offers.');
      return;
    }

    const isSaved = this.savedOfferIds().includes(offer.id);
    if (isSaved) {
      this.savedOfferService.unsaveOffer(user.id, offer.id).subscribe(() => {
        this.savedOfferIds.update(ids => ids.filter(id => id !== offer.id));
      });
    } else {
      this.savedOfferService.saveOffer(user.id, offer.id).subscribe(() => {
        this.savedOfferIds.update(ids => [...ids, offer.id]);
      });
    }
  }

  isSaved(offerId: number): boolean {
    return this.savedOfferIds().includes(offerId);
  }
}
