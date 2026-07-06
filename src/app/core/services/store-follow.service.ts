import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StoreFollow, Store } from '../models';
import { MOCK_STORES } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class StoreFollowService {
  private followsList = signal<StoreFollow[]>([]);

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    const data = localStorage.getItem('dealspot_store_follows');
    if (data) {
      try {
        this.followsList.set(JSON.parse(data));
      } catch (e) {}
    }
  }

  private saveToStorage(): void {
    localStorage.setItem('dealspot_store_follows', JSON.stringify(this.followsList()));
  }

  getFollowedStores(userId: number): Observable<StoreFollow[]> {
    const list = this.followsList().filter(f => f.user_id === userId);
    // Populate joins
    const populated = list.map(follow => {
      const store = MOCK_STORES.find(s => s.id === follow.store_id);
      follow.store = store;
      return follow;
    });
    return of(populated);
  }

  followStore(userId: number, storeId: number): Observable<StoreFollow> {
    const existing = this.followsList().find(f => f.user_id === userId && f.store_id === storeId);
    if (existing) return of(existing);

    const newFollow: StoreFollow = {
      id: Math.floor(Math.random() * 10000) + 1,
      user_id: userId,
      store_id: storeId,
      followed_at: new Date().toISOString()
    };

    this.followsList.update(list => [...list, newFollow]);
    this.saveToStorage();

    return of(newFollow);
  }

  unfollowStore(userId: number, storeId: number): Observable<boolean> {
    this.followsList.update(list => list.filter(f => !(f.user_id === userId && f.store_id === storeId)));
    this.saveToStorage();
    return of(true);
  }

  isFollowing(userId: number, storeId: number): Observable<boolean> {
    const found = this.followsList().some(f => f.user_id === userId && f.store_id === storeId);
    return of(found);
  }
}
