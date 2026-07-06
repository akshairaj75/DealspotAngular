import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CityService } from '../../../core/services/city.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { City } from '../../../core/models';

@Component({
  selector: 'app-cities-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <h2>Manage Cities</h2>
        <button class="btn btn-primary" (click)="openAddModal()">
          <span class="material-icons-round">add</span>
          <span>Add City</span>
        </button>
      </div>

      <!-- Cities Table -->
      <div class="card table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name (EN)</th>
              <th>Name (AR)</th>
              <th>Region Code</th>
              <th>Latitude</th>
              <th>Longitude</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of cities()">
              <td>{{ c.id }}</td>
              <td>{{ c.name_en }}</td>
              <td>{{ c.name_ar }}</td>
              <td><code>{{ c.region_code }}</code></td>
              <td>{{ c.latitude }}</td>
              <td>{{ c.longitude }}</td>
              <td>
                <span class="badge" [class.badge-featured]="c.is_active === 1" [class.badge-discount]="c.is_active === 0">
                  {{ c.is_active === 1 ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td>
                <div class="action-buttons-cell">
                  <button class="btn-icon" (click)="openEditModal(c)" title="Edit"><span class="material-icons-round">edit</span></button>
                  <button class="btn-icon text-danger" (click)="deleteCity(c.id)" title="Delete"><span class="material-icons-round">delete</span></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Add/Edit Modal -->
      <div class="modal-backdrop" *ngIf="isModalOpen" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editingCityId ? 'Edit City' : 'Add New City' }}</h3>
            <button class="btn-icon border-none" (click)="closeModal()"><span class="material-icons-round">close</span></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="cityForm" (submit)="onSubmit()" class="auth-form">
              <div class="form-group">
                <label class="form-label">Name (English)</label>
                <input type="text" formControlName="name_en" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Name (Arabic)</label>
                <input type="text" formControlName="name_ar" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Region Code (e.g. RUH)</label>
                <input type="text" formControlName="region_code" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Latitude</label>
                <input type="number" step="0.0001" formControlName="latitude" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Longitude</label>
                <input type="number" step="0.0001" formControlName="longitude" class="form-control">
              </div>
              <div class="form-group checkbox-label">
                <input type="checkbox" formControlName="is_active">
                <span>Active Status</span>
              </div>
              <button type="submit" [disabled]="cityForm.invalid" class="btn btn-primary w-full">Save Changes</button>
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
export class CitiesCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private cityService = inject(CityService);
  private adminService = inject(AdminService);

  cities = signal<City[]>([]);
  cityForm!: FormGroup;
  isModalOpen = false;
  editingCityId: number | null = null;

  ngOnInit(): void {
    this.loadCities();
    this.cityForm = this.fb.group({
      name_en: ['', Validators.required],
      name_ar: ['', Validators.required],
      region_code: ['', Validators.required],
      latitude: [24.0, Validators.required],
      longitude: [46.0, Validators.required],
      is_active: [true]
    });
  }

  loadCities(): void {
    this.cityService.getCities().subscribe(res => this.cities.set(res));
  }

  openAddModal(): void {
    this.editingCityId = null;
    this.cityForm.reset({ is_active: true, latitude: 24.0, longitude: 46.0 });
    this.isModalOpen = true;
  }

  openEditModal(city: City): void {
    this.editingCityId = city.id;
    this.cityForm.patchValue({
      name_en: city.name_en,
      name_ar: city.name_ar,
      region_code: city.region_code,
      latitude: city.latitude,
      longitude: city.longitude,
      is_active: city.is_active === 1
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.cityForm.invalid) return;

    const val = this.cityForm.value;
    const payload = {
      name_en: val.name_en,
      name_ar: val.name_ar,
      region_code: val.region_code,
      latitude: Number(val.latitude),
      longitude: Number(val.longitude),
      is_active: val.is_active ? 1 : 0
    };

    if (this.editingCityId) {
      this.cityService.updateCity(this.editingCityId, payload).subscribe(res => {
        this.adminService.logAction('city', res.id, 'UPDATE', 1, payload);
        this.loadCities();
        this.closeModal();
      });
    } else {
      this.cityService.createCity(payload).subscribe(res => {
        this.adminService.logAction('city', res.id, 'CREATE', 1, payload);
        this.loadCities();
        this.closeModal();
      });
    }
  }

  deleteCity(id: number): void {
    if (confirm('Are you sure you want to delete this city?')) {
      this.cityService.deleteCity(id).subscribe(() => {
        this.adminService.logAction('city', id, 'DELETE', 1);
        this.loadCities();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
