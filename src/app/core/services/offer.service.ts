import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Offer, OfferImage } from '../models';
import { MOCK_OFFERS, MOCK_OFFER_IMAGES, MOCK_STORES, MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_CITIES } from './mock-data';

export interface OfferFilters {
  cityId?: number;
  categoryId?: number;
  storeId?: number;
  minDiscount?: number;
  isFlash?: boolean;
  isFeatured?: boolean;
  search?: string;
  type?: 'online' | 'instore' | string;
}

@Injectable({
  providedIn: 'root'
})
export class OfferService {
  private offersList = signal<Offer[]>([...MOCK_OFFERS]);
  private imagesList = signal<OfferImage[]>([...MOCK_OFFER_IMAGES]);

  constructor(private http: HttpClient) {}

  getOffers(filters?: OfferFilters): Observable<Offer[]> {
    let list = this.offersList().map(o => this.populateOfferJoins(o));

    if (filters) {
      if (filters.cityId) {
        list = list.filter(o => o.city_id === filters.cityId);
      }
      if (filters.categoryId) {
        list = list.filter(o => o.category_id === filters.categoryId);
      }
      if (filters.storeId) {
        list = list.filter(o => o.store_id === filters.storeId);
      }
      if (filters.minDiscount !== undefined) {
        const minDiscount = filters.minDiscount;
        list = list.filter(o => o.discount_pct >= minDiscount);
      }
      if (filters.isFlash !== undefined) {
        list = list.filter(o => o.is_flash === (filters.isFlash ? 1 : 0));
      }
      if (filters.isFeatured !== undefined) {
        list = list.filter(o => o.is_featured === (filters.isFeatured ? 1 : 0));
      }
      if (filters.search) {
        const query = filters.search.toLowerCase();
        list = list.filter(o => 
          o.title_en.toLowerCase().includes(query) ||
          o.title_ar.toLowerCase().includes(query) ||
          o.store?.name_en.toLowerCase().includes(query) ||
          o.store?.name_ar.toLowerCase().includes(query) ||
          o.product?.name_en.toLowerCase().includes(query) ||
          o.product?.name_ar.toLowerCase().includes(query)
        );
      }
    }

    return of(list);
  }

  getOfferById(id: number): Observable<Offer | undefined> {
    const offer = this.offersList().find(o => o.id === id);
    if (offer) {
      // Increment view count dynamically on detail access
      offer.view_count += 1;
      return of(this.populateOfferJoins(offer));
    }
    return of(undefined);
  }

  private populateOfferJoins(offer: Offer): Offer {
    const store = MOCK_STORES.find(s => s.id === offer.store_id);
    const product = MOCK_PRODUCTS.find(p => p.id === offer.product_id);
    const category = MOCK_CATEGORIES.find(c => c.id === offer.category_id);
    const city = MOCK_CITIES.find(c => c.id === offer.city_id);
    const images = this.imagesList().filter(i => i.offer_id === offer.id);

    return {
      ...offer,
      store,
      product,
      category,
      city,
      images: images.length ? images : [{ id: 0, offer_id: offer.id, image_url: product?.primary_image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=60', sort_order: 1 }]
    };
  }

  // Admin CRUD
  createOffer(offer: Omit<Offer, 'id' | 'view_count' | 'save_count'>): Observable<Offer> {
    const newOffer: Offer = {
      ...offer,
      id: Math.max(...this.offersList().map(o => o.id), 0) + 1,
      view_count: 0,
      save_count: 0
    };
    this.offersList.update(list => [...list, newOffer]);
    return of(newOffer);
  }

  updateOffer(id: number, data: Partial<Offer>): Observable<Offer> {
    this.offersList.update(list => list.map(o => o.id === id ? { ...o, ...data } : o));
    return of(this.offersList().find(o => o.id === id)!);
  }

  deleteOffer(id: number): Observable<boolean> {
    this.offersList.update(list => list.filter(o => o.id !== id));
    this.imagesList.update(list => list.filter(i => i.offer_id !== id));
    return of(true);
  }

  // Offer Images CRUD
  getOfferImages(offerId: number): Observable<OfferImage[]> {
    return of(this.imagesList().filter(i => i.offer_id === offerId));
  }

  createOfferImage(img: Omit<OfferImage, 'id'>): Observable<OfferImage> {
    const newImg: OfferImage = {
      ...img,
      id: Math.max(...this.imagesList().map(i => i.id), 0) + 1
    };
    this.imagesList.update(list => [...list, newImg]);
    return of(newImg);
  }

  deleteOfferImage(id: number): Observable<boolean> {
    this.imagesList.update(list => list.filter(i => i.id !== id));
    return of(true);
  }
}
