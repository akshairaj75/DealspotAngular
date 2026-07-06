import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { AuditLog } from '../../../core/models';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <h2>System Audit Trails</h2>
      </div>

      <div class="spinner-container" *ngIf="loading">
        <div class="spinner"></div>
      </div>

      <!-- Logs Timeline List -->
      <div class="card table-wrapper" *ngIf="!loading">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Log ID</th>
              <th>Action</th>
              <th>Resource Class</th>
              <th>Resource ID</th>
              <th>Modifier Account</th>
              <th>IP Address</th>
              <th>Modification Details</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let log of auditLogs()">
              <td>{{ log.id }}</td>
              <td>
                <span class="badge" [ngClass]="log.action.toLowerCase()">
                  {{ log.action }}
                </span>
              </td>
              <td><code>{{ log.entity_type }}</code></td>
              <td>{{ log.entity_id }}</td>
              <td>User ID: {{ log.performed_by }}</td>
              <td><code>{{ log.ip_address || '127.0.0.1' }}</code></td>
              <td>
                <pre class="log-payload-desc" *ngIf="log.payload">{{ log.payload | json }}</pre>
                <span class="text-muted" *ngIf="!log.payload">No payload registered</span>
              </td>
              <td>{{ log.created_at }}</td>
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
    .admin-table td { color: var(--text-primary); vertical-align: top; }
    
    .badge.create { background: var(--primary-light); color: var(--primary); }
    .badge.update { background: var(--blue-deal-light); color: var(--blue-deal); }
    .badge.delete { background: var(--danger-light); color: var(--danger); }
    .badge.dispatch { background: var(--secondary-light); color: var(--secondary); }

    .log-payload-desc { font-family: monospace; font-size: 10px; background: var(--surface-hover); border: 1px solid var(--border); padding: 8px; border-radius: var(--radius-sm); max-width: 320px; overflow-x: auto; white-space: pre-wrap; word-break: break-all; }
  `]
})
export class AuditLogsComponent implements OnInit {
  private adminService = inject(AdminService);

  auditLogs = signal<AuditLog[]>([]);
  loading = true;

  ngOnInit(): void {
    this.adminService.getAuditLogs().subscribe({
      next: (data) => {
        this.auditLogs.set(data);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
export { TranslationService } from '../../../core/services/translation.service';

