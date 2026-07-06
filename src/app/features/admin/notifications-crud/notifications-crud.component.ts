import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NotificationService } from '../../../core/services/notification.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-notifications-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <h2>Launch Push/In-App Notification</h2>
      </div>

      <div class="profile-card card" style="max-width: 600px; padding:30px; margin-top:20px;">
        <div class="profile-alert text-success" *ngIf="successMessage">
          <span class="material-icons-round">check_circle</span>
          <span>{{ successMessage }}</span>
        </div>

        <form [formGroup]="notifForm" (submit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label class="form-label">Alert Type</label>
            <select formControlName="type" class="form-control">
              <option value="system">System Broadcast</option>
              <option value="offer">New Promotion Alert</option>
              <option value="flyer">New Brochure Announcement</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Notification Title (English)</label>
            <input type="text" formControlName="title_en" class="form-control" placeholder="e.g. Double Chicken BOGO deals live now!">
          </div>

          <div class="form-group">
            <label class="form-label">Notification Title (Arabic)</label>
            <input type="text" formControlName="title_ar" class="form-control" placeholder="مثال: عرض خاص جديد من البيك!">
          </div>

          <div class="form-group">
            <label class="form-label">Category / Deep Link Path</label>
            <input type="text" formControlName="deep_link" class="form-control" placeholder="e.g. /offers/4 or /flyers/1">
          </div>

          <button type="submit" [disabled]="notifForm.invalid || loading" class="btn btn-primary" style="margin-top:10px;">
            <span class="material-icons-round">campaign</span>
            <span>Send Alert Notification</span>
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .crud-container { display: flex; flex-direction: column; gap: 20px; }
    .crud-header { display: flex; justify-content: space-between; align-items: center; }
    .auth-form { display: flex; flex-direction: column; gap: 16px; }
    .profile-alert { display: flex; align-items: center; gap: 10px; background: var(--primary-light); border: 1px solid rgba(26, 107, 60, 0.15); border-radius: var(--radius-sm); padding: 12px; font-size: 13px; font-weight: 600; margin-bottom: 20px; color: var(--primary); }
  `]
})
export class NotificationsCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private notificationService = inject(NotificationService);
  private adminService = inject(AdminService);

  notifForm!: FormGroup;
  loading = false;
  successMessage = '';

  ngOnInit(): void {
    this.notifForm = this.fb.group({
      type: ['system', Validators.required],
      title_en: ['', Validators.required],
      title_ar: ['', Validators.required],
      deep_link: ['']
    });
  }

  onSubmit(): void {
    if (this.notifForm.invalid) return;
    this.loading = true;
    this.successMessage = '';

    const val = this.notifForm.value;
    const payload = {
      user_id: 1, // Target Fahad customer profile for demonstration
      type: val.type,
      channel: 'in_app',
      title_en: val.title_en,
      title_ar: val.title_ar,
      deep_link: val.deep_link || ''
    };

    this.notificationService.createNotification(payload).subscribe(res => {
      this.adminService.logAction('notification', res.id, 'DISPATCH', 1, payload);
      this.loading = false;
      this.successMessage = 'Notification broadcasted and saved to timeline!';
      this.notifForm.reset({ type: 'system' });
      setTimeout(() => this.successMessage = '', 3000);
    });
  }
}
export { TranslationService } from '../../../core/services/translation.service';
