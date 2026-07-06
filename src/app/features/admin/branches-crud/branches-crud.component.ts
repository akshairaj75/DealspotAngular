import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StoreService } from '../../../core/services/store.service';
import { CityService } from '../../../core/services/city.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Store, StoreBranch, City } from '../../../core/models';

@Component({
  selector: 'app-branches-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <div>
          <a [routerLink]="['/admin/stores']" class="btn-outline btn" style="padding:6px 12px; font-size:12px; margin-bottom:10px; display:inline-flex">
            <span class="material-icons-round">arrow_back</span>
            <span>Back to Stores</span>
          </a>
          <h2>Manage Outlets: {{ store()?.name_en }}</h2>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()">
          <span class="material-icons-round">add</span>
          <span>Add Branch</span>
        </button>
      </div>

      <!-- Branches Table -->
      <div class="card table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Branch Name</th>
              <th>City ID</th>
              <th>Latitude</th>
              <th>Longitude</th>
              <th>Open Time</th>
              <th>Close Time</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let b of branches()">
              <td>{{ b.id }}</td>
              <td>{{ b.branch_name }}</td>
              <td>{{ b.city_id }}</td>
              <td>{{ b.latitude }}</td>
              <td>{{ b.longitude }}</td>
              <td>{{ b.open_time.slice(0, 5) }}</td>
              <td>{{ b.close_time.slice(0, 5) }}</td>
              <td>
                <span class="badge" [class.badge-featured]="b.is_active === 1" [class.badge-discount]="b.is_active === 0">
                  {{ b.is_active === 1 ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td>
                <div class="action-buttons-cell">
                  <button class="btn-icon" (click)="openEditModal(b)" title="Edit"><span class="material-icons-round">edit</span></button>
                  <button class="btn-icon text-danger" (click)="deleteBranch(b.id)" title="Delete"><span class="material-icons-round">delete</span></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Modal -->
      <div class="modal-backdrop" *ngIf="isModalOpen" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editingBranchId ? 'Edit Branch' : 'Add Branch' }}</h3>
            <button class="btn-icon border-none" (click)="closeModal()"><span class="material-icons-round">close</span></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="branchForm" (submit)="onSubmit()" class="auth-form">
              <div class="form-group">
                <label class="form-label">Branch Name</label>
                <input type="text" formControlName="branch_name" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">City Scope</label>
                <select formControlName="city_id" class="form-control">
                  <option value="" disabled>Select City</option>
                  <option *ngFor="let c of cities()" [value]="c.id">{{ c.name_en }}</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Latitude</label>
                <input type="number" step="0.0001" formControlName="latitude" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Longitude</label>
                <input type="number" step="0.0001" formControlName="longitude" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Open Time (e.g. 08:00:00)</label>
                <input type="text" formControlName="open_time" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Close Time (e.g. 23:59:00)</label>
                <input type="text" formControlName="close_time" class="form-control">
              </div>
              <div class="form-group checkbox-label">
                <input type="checkbox" formControlName="is_active">
                <span>Active Status</span>
              </div>
              <button type="submit" [disabled]="branchForm.invalid" class="btn btn-primary w-full">Save Changes</button>
            </form>
          </div>
        </div>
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
    .w-full { width: 100%; }
    .border-none { border: none; }
  `]
})
export class BranchesCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private storeService = inject(StoreService);
  private cityService = inject(CityService);
  private adminService = inject(AdminService);

  store = signal<Store | undefined>(undefined);
  branches = signal<StoreBranch[]>([]);
  cities = signal<City[]>([]);
  
  branchForm!: FormGroup;
  isModalOpen = false;
  editingBranchId: number | null = null;
  storeId!: number;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.storeId = Number(params.get('id'));
      if (this.storeId) {
        this.storeService.getStoreById(this.storeId).subscribe(s => this.store.set(s));
        this.loadBranches();
      }
    });

    this.cityService.getCities().subscribe(res => this.cities.set(res));

    this.branchForm = this.fb.group({
      branch_name: ['', Validators.required],
      city_id: ['', Validators.required],
      latitude: [24.0, Validators.required],
      longitude: [46.0, Validators.required],
      open_time: ['08:00:00', Validators.required],
      close_time: ['23:00:00', Validators.required],
      is_active: [true]
    });
  }

  loadBranches(): void {
    this.storeService.getBranches(this.storeId).subscribe(res => this.branches.set(res));
  }

  openAddModal(): void {
    this.editingBranchId = null;
    this.branchForm.reset({ is_active: true, open_time: '08:00:00', close_time: '23:00:00', latitude: 24.0, longitude: 46.0 });
    this.isModalOpen = true;
  }

  openEditModal(branch: StoreBranch): void {
    this.editingBranchId = branch.id;
    this.branchForm.patchValue({
      branch_name: branch.branch_name,
      city_id: branch.city_id,
      latitude: branch.latitude,
      longitude: branch.longitude,
      open_time: branch.open_time,
      close_time: branch.close_time,
      is_active: branch.is_active === 1
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.branchForm.invalid) return;

    const val = this.branchForm.value;
    const payload = {
      store_id: this.storeId,
      branch_name: val.branch_name,
      city_id: Number(val.city_id),
      latitude: Number(val.latitude),
      longitude: Number(val.longitude),
      open_time: val.open_time,
      close_time: val.close_time,
      is_active: val.is_active ? 1 : 0
    };

    if (this.editingBranchId) {
      this.storeService.updateBranch(this.editingBranchId, payload).subscribe(res => {
        this.adminService.logAction('store_branch', res.id, 'UPDATE', 1, payload);
        this.loadBranches();
        this.closeModal();
      });
    } else {
      this.storeService.createBranch(payload).subscribe(res => {
        this.adminService.logAction('store_branch', res.id, 'CREATE', 1, payload);
        this.loadBranches();
        this.closeModal();
      });
    }
  }

  deleteBranch(id: number): void {
    if (confirm('Are you sure you want to delete this branch?')) {
      this.storeService.deleteBranch(id).subscribe(() => {
        this.adminService.logAction('store_branch', id, 'DELETE', 1);
        this.loadBranches();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
