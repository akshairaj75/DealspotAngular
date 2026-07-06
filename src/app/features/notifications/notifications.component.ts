import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { AuthService } from '../../core/services/auth.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { Notification } from '../../core/models';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  template: `
    <div class="notifications-container">
      <div class="notifications-header">
        <div>
          <h1 class="page-title">Notifications</h1>
          <p class="page-subtitle">Stay updated with newly launched deals and flyers from followed shops</p>
        </div>
        <button 
          *ngIf="notifications().length > 0" 
          class="btn btn-outline" 
          (click)="markAllRead()"
        >
          <span class="material-icons-round">done_all</span>
          <span>Mark All Read</span>
        </button>
      </div>

      <div class="spinner-container" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <div class="empty-state" *ngIf="!loading && notifications().length === 0">
        <span class="material-icons-round empty-state-icon">notifications_none</span>
        <h3 class="empty-state-title">All caught up!</h3>
        <p class="empty-state-desc">You don't have any notifications at the moment. We'll notify you here when new offers are published.</p>
      </div>

      <div class="notifications-list" *ngIf="!loading && notifications().length > 0">
        <div 
          *ngFor="let n of notifications()" 
          class="notification-item card" 
          [class.unread]="n.is_read === 0"
          (click)="markRead(n)"
        >
          <div class="notification-icon-col" [ngClass]="n.type">
            <span class="material-icons-round" *ngIf="n.type === 'offer'">local_offer</span>
            <span class="material-icons-round" *ngIf="n.type === 'flyer'">menu_book</span>
            <span class="material-icons-round" *ngIf="n.type === 'system'">settings</span>
          </div>

          <div class="notification-body-col">
            <h4 class="notification-title">{{ n | translate:'title' }}</h4>
            <p class="notification-time">{{ getRelativeTime(n.sent_at) }}</p>
          </div>

          <div class="notification-action-col">
            <a *ngIf="n.deep_link" [routerLink]="n.deep_link" class="btn btn-outline btn-icon-only" style="width:32px; height:32px;">
              <span class="material-icons-round">chevron_right</span>
            </a>
            <span class="unread-dot" *ngIf="n.is_read === 0"></span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notifications-container {
      display: flex;
      flex-direction: column;
      gap: 30px;
    }
    .notifications-header {
      border-bottom: 1px solid var(--border);
      padding-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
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
    .notifications-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-width: 800px;
    }
    .notification-item {
      display: flex;
      padding: 16px 20px;
      gap: 16px;
      align-items: center;
      cursor: pointer;
      transition: var(--transition-fast);
    }
    .notification-item.unread {
      background: var(--primary-light);
      border-color: var(--primary);
    }
    .notification-icon-col {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--surface-hover);
      color: var(--text-secondary);
    }
    .notification-icon-col.offer {
      background: var(--primary-light);
      color: var(--primary);
    }
    .notification-icon-col.flyer {
      background: var(--blue-deal-light);
      color: var(--blue-deal);
    }
    .notification-icon-col.system {
      background: var(--danger-light);
      color: var(--danger);
    }
    .notification-body-col {
      flex: 1;
    }
    .notification-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--text-primary);
    }
    .notification-time {
      font-size: 11px;
      color: var(--text-muted);
      margin-top: 2px;
    }
    .notification-action-col {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .unread-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--primary);
    }
  `]
})
export class NotificationsComponent implements OnInit {
  private notificationService = inject(NotificationService);
  private authService = inject(AuthService);

  notifications = signal<Notification[]>([]);
  loading = true;

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.notificationService.getNotifications(user.id).subscribe({
        next: (data) => {
          this.notifications.set(data);
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  markRead(notification: Notification): void {
    if (notification.is_read === 1) return;
    this.notificationService.markAsRead(notification.id).subscribe(() => {
      this.notifications.update(list => list.map(n => n.id === notification.id ? { ...n, is_read: 1 } : n));
    });
  }

  markAllRead(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.notificationService.markAllAsRead(user.id).subscribe(() => {
        this.notifications.update(list => list.map(n => ({ ...n, is_read: 1 })));
      });
    }
  }

  getRelativeTime(isoString: string): string {
    const date = new Date(isoString);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}

