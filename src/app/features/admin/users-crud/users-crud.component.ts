import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { User } from '../../../core/models';

@Component({
  selector: 'app-users-crud',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <h2>Manage Customer Profiles</h2>
      </div>

      <!-- Users Table -->
      <div class="card table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>User ID</th>
              <th>Full Name</th>
              <th>Email Address</th>
              <th>Phone Number</th>
              <th>Language</th>
              <th>Email Verified</th>
              <th>Phone Verified</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let u of users()">
              <td>{{ u.id }}</td>
              <td><strong>{{ u.full_name }}</strong></td>
              <td>{{ u.email }}</td>
              <td>{{ u.phone || 'N/A' }}</td>
              <td><code>{{ u.preferred_lang.toUpperCase() }}</code></td>
              <td>
                <span class="badge" [class.badge-featured]="u.email_verified === 1" [class.badge-discount]="u.email_verified === 0">
                  {{ u.email_verified === 1 ? 'Verified' : 'No' }}
                </span>
              </td>
              <td>
                <span class="badge" [class.badge-featured]="u.phone_verified === 1" [class.badge-discount]="u.phone_verified === 0">
                  {{ u.phone_verified === 1 ? 'Verified' : 'No' }}
                </span>
              </td>
              <td>
                <span class="badge" [class.badge-featured]="u.is_active === 1" [class.badge-discount]="u.is_active === 0">
                  {{ u.is_active === 1 ? 'Active' : 'Banned' }}
                </span>
              </td>
              <td>
                <div class="action-buttons-cell">
                  <button 
                    class="btn-icon" 
                    [class.text-danger]="u.is_active === 1"
                    (click)="toggleStatus(u)" 
                    [title]="u.is_active === 1 ? 'Ban User' : 'Activate User'"
                  >
                    <span class="material-icons-round">{{ u.is_active === 1 ? 'block' : 'check_circle' }}</span>
                  </button>
                  <button class="btn-icon text-danger" (click)="deleteUser(u.id)" title="Delete Account"><span class="material-icons-round">delete</span></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .crud-container { display: flex; flex-direction: column; gap: 20px; }
    .crud-header { display: flex; justify-content: space-between; align-items: center; }
    .table-wrapper { overflow-x: auto; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md); }
    .admin-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; }
    .admin-table th, .admin-table td { padding: 14px 20px; border-bottom: 1px solid var(--border); }
    .admin-table th { font-weight: 700; color: var(--text-secondary); background: var(--surface-hover); }
    .admin-table td { color: var(--text-primary); }
    .action-buttons-cell { display: flex; gap: 8px; }
    .action-buttons-cell button { width: 30px; height: 30px; }
  `]
})
export class UsersCrudComponent implements OnInit {
  private adminService = inject(AdminService);

  users = signal<User[]>([]);
  loading = true;

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.adminService.getUsers().subscribe(res => {
      this.users.set(res);
      this.loading = false;
    });
  }

  toggleStatus(user: User): void {
    const nextStatus = user.is_active === 1 ? 0 : 1;
    const actionLabel = nextStatus === 0 ? 'BAN' : 'ACTIVATE';
    
    if (confirm(`Are you sure you want to ${actionLabel.toLowerCase()} user ${user.full_name}?`)) {
      this.adminService.updateUserStatus(user.id, nextStatus).subscribe(() => {
        this.adminService.logAction('user', user.id, actionLabel, 1);
        this.loadUsers();
      });
    }
  }

  deleteUser(id: number): void {
    if (confirm('Are you sure you want to delete this user profile? This action is permanent.')) {
      this.adminService.deleteUser(id).subscribe(() => {
        this.adminService.logAction('user', id, 'DELETE', 1);
        this.loadUsers();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
