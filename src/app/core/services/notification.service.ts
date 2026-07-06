import { Injectable, signal, computed } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Notification } from '../models';
import { MOCK_NOTIFICATIONS } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsList = signal<Notification[]>([...MOCK_NOTIFICATIONS]);

  readonly unreadCount = computed(() => 
    this.notificationsList().filter(n => n.is_read === 0).length
  );

  constructor() {}

  getNotifications(userId: number): Observable<Notification[]> {
    return of(this.notificationsList().filter(n => n.user_id === userId));
  }

  markAsRead(id: number): Observable<Notification> {
    this.notificationsList.update(list => list.map(n => n.id === id ? { ...n, is_read: 1 } : n));
    return of(this.notificationsList().find(n => n.id === id)!);
  }

  markAllAsRead(userId: number): Observable<boolean> {
    this.notificationsList.update(list => list.map(n => n.user_id === userId ? { ...n, is_read: 1 } : n));
    return of(true);
  }

  createNotification(notif: Omit<Notification, 'id' | 'is_read' | 'sent_at'>): Observable<Notification> {
    const newNotif: Notification = {
      ...notif,
      id: Math.max(...this.notificationsList().map(n => n.id), 0) + 1,
      is_read: 0,
      sent_at: new Date().toISOString()
    };
    this.notificationsList.update(list => [newNotif, ...list]);
    return of(newNotif);
  }

  deleteNotification(id: number): Observable<boolean> {
    this.notificationsList.update(list => list.filter(n => n.id !== id));
    return of(true);
  }
}
