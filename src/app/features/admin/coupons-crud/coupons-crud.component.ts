import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CouponService } from '../../../core/services/coupon.service';
import { StoreService } from '../../../core/services/store.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { CouponCode, Store } from '../../../core/models';

@Component({
  selector: 'app-coupons-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <h2>Manage Coupon Codes</h2>
        <button class="btn btn-primary" (click)="openAddModal()">
          <span class="material-icons-round">add</span>
          <span>Add Coupon</span>
        </button>
      </div>

      <!-- Coupons Table -->
      <div class="card table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Coupon Code</th>
              <th>Partner Store</th>
              <th>Discount Type</th>
              <th>Value</th>
              <th>Min Cart Requirement</th>
              <th>Usage Limit</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of coupons()">
              <td>{{ c.id }}</td>
              <td><code><strong>{{ c.code }}</strong></code></td>
              <td>{{ c.store?.name_en || 'Store ID: ' + c.store_id }}</td>
              <td>{{ c.discount_type }}</td>
              <td>{{ c.discount_value }} {{ c.discount_type === 'PERCENTAGE' ? '%' : 'SAR' }}</td>
              <td>{{ c.min_cart_value }} SAR</td>
              <td>{{ c.used_count }} / {{ c.max_uses || 'Unlimited' }}</td>
              <td>
                <span class="badge" [class.badge-featured]="c.is_active === 1" [class.badge-discount]="c.is_active === 0">
                  {{ c.is_active === 1 ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td>
                <div class="action-buttons-cell">
                  <button class="btn-icon" (click)="openEditModal(c)" title="Edit"><span class="material-icons-round">edit</span></button>
                  <button class="btn-icon text-danger" (click)="deleteCoupon(c.id)" title="Delete"><span class="material-icons-round">delete</span></button>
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
            <h3>{{ editingCouponId ? 'Edit Coupon' : 'Add Coupon' }}</h3>
            <button class="btn-icon border-none" (click)="closeModal()"><span class="material-icons-round">close</span></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="couponForm" (submit)="onSubmit()" class="auth-form">
              <div class="form-group">
                <label class="form-label">Coupon Code (e.g. EXTRA10)</label>
                <input type="text" formControlName="code" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Linked Retailer Store</label>
                <select formControlName="store_id" class="form-control">
                  <option value="" disabled>Select Store</option>
                  <option *ngFor="let s of stores()" [value]="s.id">{{ s.name_en }}</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Discount Type</label>
                <select formControlName="discount_type" class="form-control">
                  <option value="PERCENTAGE">PERCENTAGE (%)</option>
                  <option value="FIXED">FIXED VALUE (SAR)</option>
                  <option value="FREE_SHIPPING">FREE SHIPPING</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Discount Value</label>
                <input type="number" formControlName="discount_value" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Minimum Purchase Value (SAR)</label>
                <input type="number" formControlName="min_cart_value" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Maximum Total Uses</label>
                <input type="number" formControlName="max_uses" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Valid From</label>
                <input type="date" formControlName="valid_from" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Valid Until</label>
                <input type="date" formControlName="valid_until" class="form-control">
              </div>
              <div class="form-group checkbox-label">
                <input type="checkbox" formControlName="is_active">
                <span>Active Status</span>
              </div>
              <button type="submit" [disabled]="couponForm.invalid" class="btn btn-primary w-full">Save Changes</button>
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
export class CouponsCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private couponService = inject(CouponService);
  private storeService = inject(StoreService);
  private adminService = inject(AdminService);

  coupons = signal<CouponCode[]>([]);
  stores = signal<Store[]>([]);
  
  couponForm!: FormGroup;
  isModalOpen = false;
  editingCouponId: number | null = null;

  ngOnInit(): void {
    this.loadCoupons();
    this.storeService.getStores().subscribe(res => this.stores.set(res));

    this.couponForm = this.fb.group({
      code: ['', Validators.required],
      store_id: ['', Validators.required],
      discount_type: ['PERCENTAGE', Validators.required],
      discount_value: [10, Validators.required],
      min_cart_value: [100, Validators.required],
      max_uses: [100],
      valid_from: ['', Validators.required],
      valid_until: ['', Validators.required],
      is_active: [true]
    });
  }

  loadCoupons(): void {
    this.couponService.getCoupons().subscribe(res => this.coupons.set(res));
  }

  openAddModal(): void {
    this.editingCouponId = null;
    this.couponForm.reset({ is_active: true, discount_type: 'PERCENTAGE', discount_value: 10, min_cart_value: 100, max_uses: 100 });
    this.isModalOpen = true;
  }

  openEditModal(c: CouponCode): void {
    this.editingCouponId = c.id;
    this.couponForm.patchValue({
      code: c.code,
      store_id: c.store_id,
      discount_type: c.discount_type,
      discount_value: c.discount_value,
      min_cart_value: c.min_cart_value || 0,
      max_uses: c.max_uses || 100,
      valid_from: c.valid_from,
      valid_until: c.valid_until,
      is_active: c.is_active === 1
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.couponForm.invalid) return;

    const val = this.couponForm.value;
    const payload = {
      code: val.code,
      store_id: Number(val.store_id),
      discount_type: val.discount_type,
      discount_value: Number(val.discount_value),
      min_cart_value: Number(val.min_cart_value),
      max_uses: Number(val.max_uses),
      valid_from: val.valid_from,
      valid_until: val.valid_until,
      is_active: val.is_active ? 1 : 0
    };

    if (this.editingCouponId) {
      this.couponService.updateCoupon(this.editingCouponId, payload).subscribe(res => {
        this.adminService.logAction('coupon_code', res.id, 'UPDATE', 1, payload);
        this.loadCoupons();
        this.closeModal();
      });
    } else {
      this.couponService.createCoupon(payload).subscribe(res => {
        this.adminService.logAction('coupon_code', res.id, 'CREATE', 1, payload);
        this.loadCoupons();
        this.closeModal();
      });
    }
  }

  deleteCoupon(id: number): void {
    if (confirm('Are you sure you want to delete this coupon?')) {
      this.couponService.deleteCoupon(id).subscribe(() => {
        this.adminService.logAction('coupon_code', id, 'DELETE', 1);
        this.loadCoupons();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
