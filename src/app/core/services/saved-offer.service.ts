import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { SavedOffer, Offer } from '../models';
import { MOCK_OFFERS, MOCK_STORES, MOCK_PRODUCTS } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class SavedOfferService {
  private savedList = signal<SavedOffer[]>([]);

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const data = localStorage.getItem('dealspot_saved_offers');
    if (data) {
      try {
        this.savedList.set(JSON.parse(data));
      } catch (e) {}
    }
  }

  private saveToStorage(): void {
    localStorage.setItem('dealspot_saved_offers', JSON.stringify(this.savedList()));
  }

  getSavedOffers(userId: number): Observable<SavedOffer[]> {
    const list = this.savedList().filter(s => s.user_id === userId);
    // Populate joins
    const populated = list.map(saved => {
      const offer = MOCK_OFFERS.find(o => o.id === saved.offer_id);
      if (offer) {
        const store = MOCK_STORES.find(s => s.id === offer.store_id);
        const product = MOCK_PRODUCTS.find(p => p.id === offer.product_id);
        saved.offer = { ...offer, store, product };
      }
      return saved;
    });
    return of(populated);
  }

  saveOffer(userId: number, offerId: number): Observable<SavedOffer> {
    const existing = this.savedList().find(s => s.user_id === userId && s.offer_id === offerId);
    if (existing) return of(existing);

    const newSave: SavedOffer = {
      id: Math.floor(Math.random() * 10000) + 1,
      user_id: userId,
      offer_id: offerId,
      saved_at: new Date().toISOString()
    };

    this.savedList.update(list => [...list, newSave]);
    this.saveToStorage();

    // Increment offer save count in-memory
    const offer = MOCK_OFFERS.find(o => o.id === offerId);
    if (offer) offer.save_count += 1;

    return of(newSave);
  }

  unsaveOffer(userId: number, offerId: number): Observable<boolean> {
    this.savedList.update(list => list.filter(s => !(s.user_id === userId && s.offer_id === offerId)));
    this.saveToStorage();

    // Decrement offer save count
    const offer = MOCK_OFFERS.find(o => o.id === offerId);
    if (offer && offer.save_count > 0) offer.save_count -= 1;

    return of(true);
  }

  isSaved(userId: number, offerId: number): Observable<boolean> {
    const found = this.savedList().some(s => s.user_id === userId && s.offer_id === offerId);
    return of(found);
  }
}
