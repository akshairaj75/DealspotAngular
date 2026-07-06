import { Injectable, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { User, AuditLog } from '../models';
import { MOCK_AUDIT_LOGS } from './mock-data';
import { MOCK_CITIES, MOCK_CATEGORIES, MOCK_STORES, MOCK_OFFERS, MOCK_FLYERS, MOCK_COUPONS } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private usersList = signal<User[]>([
    { id: 1, city_id: 1, full_name: 'Ahmed Al-Shehri', email: 'ahmed@example.com', phone: '+966551234567', preferred_lang: 'ar', email_verified: 1, phone_verified: 1, is_active: 1 },
    { id: 2, city_id: 2, full_name: 'Sara Bin Khalid', email: 'sara@example.com', phone: '+966567890123', preferred_lang: 'en', email_verified: 1, phone_verified: 0, is_active: 1 },
    { id: 3, city_id: 1, full_name: 'Fahad Al-Otaibi', email: 'fahad@example.com', phone: '+966501234567', preferred_lang: 'en', email_verified: 1, phone_verified: 1, is_active: 1 }
  ]);

  private logsList = signal<AuditLog[]>([...MOCK_AUDIT_LOGS]);

  constructor() {}

  // User Management
  getUsers(): Observable<User[]> {
    return of(this.usersList());
  }

  updateUserStatus(id: number, isActive: number): Observable<User> {
    this.usersList.update(list => list.map(u => u.id === id ? { ...u, is_active: isActive } : u));
    return of(this.usersList().find(u => u.id === id)!);
  }

  deleteUser(id: number): Observable<boolean> {
    this.usersList.update(list => list.filter(u => u.id !== id));
    return of(true);
  }

  // Audit Logs
  getAuditLogs(): Observable<AuditLog[]> {
    return of(this.logsList());
  }

  logAction(entityType: string, entityId: number, action: string, performedBy: number, payload?: any): void {
    const log: AuditLog = {
      id: Math.max(...this.logsList().map(l => l.id), 0) + 1,
      entity_type: entityType,
      entity_id: entityId,
      action,
      performed_by: performedBy,
      ip_address: '127.0.0.1',
      payload,
      created_at: new Date().toISOString()
    };
    this.logsList.update(list => [log, ...list]);
  }

  // Dashboard Stats
  getDashboardStats(): Observable<any> {
    return of({
      cities: MOCK_CITIES.length,
      categories: MOCK_CATEGORIES.length,
      stores: MOCK_STORES.length,
      offers: MOCK_OFFERS.length,
      flyers: MOCK_FLYERS.length,
      coupons: MOCK_COUPONS.length,
      users: this.usersList().length,
      views: MOCK_OFFERS.reduce((sum, o) => sum + o.view_count, 0) + MOCK_FLYERS.reduce((sum, f) => sum + f.view_count, 0),
      saves: MOCK_OFFERS.reduce((sum, o) => sum + o.save_count, 0)
    });
  }
}
