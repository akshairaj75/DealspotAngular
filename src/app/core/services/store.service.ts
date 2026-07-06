import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Store, StoreBranch } from '../models';
import { MOCK_STORES, MOCK_BRANCHES } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  private storesList = signal<Store[]>([...MOCK_STORES]);
  private branchesList = signal<StoreBranch[]>([...MOCK_BRANCHES]);

  constructor(private http: HttpClient) {}

  getStores(): Observable<Store[]> {
    return of(this.storesList());
  }

  getStoreById(id: number): Observable<Store | undefined> {
    const store = this.storesList().find(s => s.id === id);
    return of(store);
  }

  getBranches(storeId: number): Observable<StoreBranch[]> {
    return of(this.branchesList().filter(b => b.store_id === storeId));
  }

  getAllBranches(): Observable<StoreBranch[]> {
    return of(this.branchesList());
  }

  // Admin Store CRUD
  createStore(store: Omit<Store, 'id'>): Observable<Store> {
    const newStore: Store = {
      ...store,
      id: Math.max(...this.storesList().map(s => s.id), 0) + 1
    };
    this.storesList.update(list => [...list, newStore]);
    return of(newStore);
  }

  updateStore(id: number, data: Partial<Store>): Observable<Store> {
    this.storesList.update(list => list.map(s => s.id === id ? { ...s, ...data } : s));
    return of(this.storesList().find(s => s.id === id)!);
  }

  deleteStore(id: number): Observable<boolean> {
    this.storesList.update(list => list.filter(s => s.id !== id));
    this.branchesList.update(list => list.filter(b => b.store_id !== id));
    return of(true);
  }

  // Admin Branch CRUD
  createBranch(branch: Omit<StoreBranch, 'id'>): Observable<StoreBranch> {
    const newBranch: StoreBranch = {
      ...branch,
      id: Math.max(...this.branchesList().map(b => b.id), 0) + 1
    };
    this.branchesList.update(list => [...list, newBranch]);
    return of(newBranch);
  }

  updateBranch(id: number, data: Partial<StoreBranch>): Observable<StoreBranch> {
    this.branchesList.update(list => list.map(b => b.id === id ? { ...b, ...data } : b));
    return of(this.branchesList().find(b => b.id === id)!);
  }

  deleteBranch(id: number): Observable<boolean> {
    this.branchesList.update(list => list.filter(b => b.id !== id));
    return of(true);
  }
}
