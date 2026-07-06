import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CityService } from '../../core/services/city.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { City, User } from '../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="profile-container">
      <div class="profile-header">
        <h1 class="page-title">My Profile</h1>
        <p class="page-subtitle">Manage your personal settings, language preference, and home city</p>
      </div>

      <div class="profile-card card" style="max-width: 600px; padding: 30px; margin-top: 20px;">
        <div class="profile-alert text-success" *ngIf="successMessage">
          <span class="material-icons-round">check_circle</span>
          <span>{{ successMessage }}</span>
        </div>

        <form [formGroup]="profileForm" (submit)="onSubmit()" class="profile-form">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" formControlName="fullName" class="form-control">
          </div>

          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" formControlName="email" class="form-control" readonly style="background: var(--surface-hover); cursor: not-allowed;">
            <span class="helper-text">Email address cannot be changed</span>
          </div>

          <div class="form-group">
            <label class="form-label">Phone Number</label>
            <input type="text" formControlName="phone" class="form-control">
          </div>

          <div class="form-group">
            <label class="form-label">Preferred Language</label>
            <select formControlName="preferredLang" class="form-control">
              <option value="en">English</option>
              <option value="ar">العربية (Arabic)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Home City</label>
            <select formControlName="cityId" class="form-control">
              <option *ngFor="let c of cities" [value]="c.id">{{ c | translate:'name' }}</option>
            </select>
          </div>

          <button type="submit" [disabled]="profileForm.invalid || loading" class="btn btn-primary" style="margin-top: 10px;">
            <span>Save Profile</span>
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .profile-header {
      border-bottom: 1px solid var(--border);
      padding-bottom: 16px;
    }
    .page-title {
      font-size: 24px;
      font-weight: 800;
      color: var(--text-primary);
    }
    .page-subtitle {
      font-size: 14px;
      color: var(--text-secondary);
    }
    .profile-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .helper-text {
      font-size: 11px;
      color: var(--text-muted);
      margin-top: 4px;
      display: block;
    }
    .profile-alert {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--primary-light);
      border: 1px solid rgba(26, 107, 60, 0.15);
      border-radius: var(--radius-sm);
      padding: 12px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 20px;
    }
    .text-success {
      color: var(--primary);
    }
  `]
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private cityService = inject(CityService);
  private translationService = inject(TranslationService);

  profileForm!: FormGroup;
  cities: City[] = [];
  successMessage = '';
  loading = false;

  ngOnInit(): void {
    this.cityService.getCities().subscribe(c => this.cities = c);
    const user = this.authService.currentUser();
    
    this.profileForm = this.fb.group({
      fullName: [user?.full_name || '', [Validators.required]],
      email: [user?.email || ''],
      phone: [user?.phone || ''],
      preferredLang: [user?.preferred_lang || 'en', [Validators.required]],
      cityId: [user?.city_id || '', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.profileForm.invalid) return;
    this.loading = true;
    this.successMessage = '';

    const user = this.authService.currentUser();
    if (user) {
      const updatedUser: User = {
        ...user,
        full_name: this.profileForm.value.fullName,
        phone: this.profileForm.value.phone,
        preferred_lang: this.profileForm.value.preferredLang,
        city_id: Number(this.profileForm.value.cityId)
      };

      this.authService.updateProfile(updatedUser).subscribe(() => {
        // Sync layout language and active city
        this.translationService.setLanguage(updatedUser.preferred_lang);
        const homeCity = this.cities.find(c => c.id === updatedUser.city_id);
        if (homeCity) {
          this.cityService.selectCity(homeCity);
        }

        this.loading = false;
        this.successMessage = 'Profile updated successfully!';
        setTimeout(() => this.successMessage = '', 3000);
      });
    }
  }
}

