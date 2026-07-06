import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, tap, throwError } from 'rxjs';
import { User, AdminUser } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSignal = signal<User | null>(null);
  private currentAdminSignal = signal<AdminUser | null>(null);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly currentAdmin = this.currentAdminSignal.asReadonly();

  readonly isLoggedIn = computed(() => this.currentUserSignal() !== null);
  readonly isAdminLoggedIn = computed(() => this.currentAdminSignal() !== null);

  constructor(private http: HttpClient, private router: Router) {
    // Restore sessions from localStorage
    const savedUser = localStorage.getItem('dealspot_user');
    const savedAdmin = localStorage.getItem('dealspot_admin_user');

    if (savedUser) {
      try { this.currentUserSignal.set(JSON.parse(savedUser)); } catch (e) {}
    }
    if (savedAdmin) {
      try { this.currentAdminSignal.set(JSON.parse(savedAdmin)); } catch (e) {}
    }
  }

  // Customer Login
  login(email: string, password_hash: string): Observable<any> {
    // If we want real API: return this.http.post<any>('/api/auth/login', { email, password_hash })
    // For now, simulate success with mock user
    if (email.includes('admin')) {
      return throwError(() => new Error('Please use admin portal for administrator login.'));
    }

    const mockUser: User = {
      id: 101,
      city_id: 1, // Default Riyadh
      full_name: 'Fahad Al-Otaibi',
      email: email,
      phone: '+966501234567',
      preferred_lang: 'en',
      email_verified: 1,
      phone_verified: 1,
      is_active: 1
    };

    return of({ token: 'mock-jwt-token-customer-123', user: mockUser }).pipe(
      tap(res => {
        localStorage.setItem('dealspot_token', res.token);
        localStorage.setItem('dealspot_user', JSON.stringify(res.user));
        this.currentUserSignal.set(res.user);
      })
    );
  }

  // Customer Register
  register(fullName: string, email: string, phone: string, cityId: number): Observable<any> {
    const mockUser: User = {
      id: Math.floor(Math.random() * 1000) + 200,
      city_id: cityId,
      full_name: fullName,
      email: email,
      phone: phone,
      preferred_lang: 'en',
      email_verified: 1,
      phone_verified: 0,
      is_active: 1
    };

    return of({ token: 'mock-jwt-token-new-' + mockUser.id, user: mockUser }).pipe(
      tap(res => {
        localStorage.setItem('dealspot_token', res.token);
        localStorage.setItem('dealspot_user', JSON.stringify(res.user));
        this.currentUserSignal.set(res.user);
      })
    );
  }

  // Admin Login
  adminLogin(email: string, password_hash: string): Observable<any> {
    // Simulated admin accounts
    const mockAdmin: AdminUser = {
      id: 1,
      full_name: 'System Administrator',
      email: email,
      role: 'superadmin',
      is_active: 1,
      last_login_at: new Date().toISOString()
    };

    return of({ token: 'mock-jwt-token-admin-999', user: mockAdmin }).pipe(
      tap(res => {
        localStorage.setItem('dealspot_admin_token', res.token);
        localStorage.setItem('dealspot_admin_user', JSON.stringify(res.user));
        this.currentAdminSignal.set(res.user);
        
        // Also log into user slot for unified api headers if necessary
        localStorage.setItem('dealspot_token', res.token);
        localStorage.setItem('dealspot_user', JSON.stringify({
          id: 999,
          full_name: mockAdmin.full_name,
          email: mockAdmin.email,
          preferred_lang: 'en',
          email_verified: 1,
          phone_verified: 1,
          is_active: 1
        }));
      })
    );
  }

  // Logout
  logout(): void {
    localStorage.removeItem('dealspot_token');
    localStorage.removeItem('dealspot_user');
    localStorage.removeItem('dealspot_admin_token');
    localStorage.removeItem('dealspot_admin_user');
    this.currentUserSignal.set(null);
    this.currentAdminSignal.set(null);
    this.router.navigate(['/']);
  }

  updateProfile(user: User): Observable<User> {
    this.currentUserSignal.set(user);
    localStorage.setItem('dealspot_user', JSON.stringify(user));
    return of(user);
  }
}
