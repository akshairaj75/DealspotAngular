import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Flyer, FlyerPage } from '../models';
import { MOCK_FLYERS, MOCK_FLYER_PAGES, MOCK_STORES, MOCK_CITIES } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class FlyerService {
  private flyersList = signal<Flyer[]>([...MOCK_FLYERS]);
  private pagesList = signal<FlyerPage[]>([...MOCK_FLYER_PAGES]);

  constructor(private http: HttpClient) {}

  getFlyers(cityId?: number): Observable<Flyer[]> {
    let list = this.flyersList().map(f => this.populateFlyerJoins(f));
    if (cityId) {
      list = list.filter(f => f.city_id === cityId);
    }
    return of(list);
  }

  getFlyerById(id: number): Observable<Flyer | undefined> {
    const flyer = this.flyersList().find(f => f.id === id);
    if (flyer) {
      flyer.view_count += 1;
      return of(this.populateFlyerJoins(flyer));
    }
    return of(undefined);
  }

  private populateFlyerJoins(flyer: Flyer): Flyer {
    const store = MOCK_STORES.find(s => s.id === flyer.store_id);
    const city = MOCK_CITIES.find(c => c.id === flyer.city_id);
    const pages = this.pagesList().filter(p => p.flyer_id === flyer.id);

    return {
      ...flyer,
      store,
      city,
      pages
    };
  }

  // Admin CRUD
  createFlyer(flyer: Omit<Flyer, 'id' | 'view_count'>): Observable<Flyer> {
    const newFlyer: Flyer = {
      ...flyer,
      id: Math.max(...this.flyersList().map(f => f.id), 0) + 1,
      view_count: 0
    };
    this.flyersList.update(list => [...list, newFlyer]);
    return of(newFlyer);
  }

  updateFlyer(id: number, data: Partial<Flyer>): Observable<Flyer> {
    this.flyersList.update(list => list.map(f => f.id === id ? { ...f, ...data } : f));
    return of(this.flyersList().find(f => f.id === id)!);
  }

  deleteFlyer(id: number): Observable<boolean> {
    this.flyersList.update(list => list.filter(f => f.id !== id));
    this.pagesList.update(list => list.filter(p => p.flyer_id !== id));
    return of(true);
  }

  // Flyer Pages CRUD
  getFlyerPages(flyerId: number): Observable<FlyerPage[]> {
    return of(this.pagesList().filter(p => p.flyer_id === flyerId));
  }

  createFlyerPage(page: Omit<FlyerPage, 'id'>): Observable<FlyerPage> {
    const newPage: FlyerPage = {
      ...page,
      id: Math.max(...this.pagesList().map(p => p.id), 0) + 1
    };
    this.pagesList.update(list => [...list, newPage]);
    
    // Auto update total_pages in flyer
    const fId = page.flyer_id;
    const currentPagesCount = this.pagesList().filter(p => p.flyer_id === fId).length;
    this.updateFlyer(fId, { total_pages: currentPagesCount });

    return of(newPage);
  }

  deleteFlyerPage(id: number): Observable<boolean> {
    const pageObj = this.pagesList().find(p => p.id === id);
    this.pagesList.update(list => list.filter(p => p.id !== id));

    if (pageObj) {
      const fId = pageObj.flyer_id;
      const currentPagesCount = this.pagesList().filter(p => p.flyer_id === fId).length;
      this.updateFlyer(fId, { total_pages: currentPagesCount });
    }

    return of(true);
  }
}
