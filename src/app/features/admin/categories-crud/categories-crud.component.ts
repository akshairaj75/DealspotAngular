import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CategoryService } from '../../../core/services/category.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Category } from '../../../core/models';

@Component({
  selector: 'app-categories-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <h2>Manage Categories</h2>
        <button class="btn btn-primary" (click)="openAddModal()">
          <span class="material-icons-round">add</span>
          <span>Add Category</span>
        </button>
      </div>

      <div class="card table-wrapper">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name (EN)</th>
              <th>Name (AR)</th>
              <th>Icon Slug</th>
              <th>Parent ID</th>
              <th>Sort Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let cat of categories()">
              <td>{{ cat.id }}</td>
              <td>{{ cat.name_en }}</td>
              <td>{{ cat.name_ar }}</td>
              <td>
                <div style="display:flex;align-items:center;gap:6px">
                  <span class="material-icons-round text-primary">{{ cat.icon_slug }}</span>
                  <code>{{ cat.icon_slug }}</code>
                </div>
              </td>
              <td>{{ cat.parent_id || 'None (Root)' }}</td>
              <td>{{ cat.sort_order }}</td>
              <td>
                <span class="badge" [class.badge-featured]="cat.is_active === 1" [class.badge-discount]="cat.is_active === 0">
                  {{ cat.is_active === 1 ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td>
                <div class="action-buttons-cell">
                  <button class="btn-icon" (click)="openEditModal(cat)" title="Edit"><span class="material-icons-round">edit</span></button>
                  <button class="btn-icon text-danger" (click)="deleteCategory(cat.id)" title="Delete"><span class="material-icons-round">delete</span></button>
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
            <h3>{{ editingCategoryId ? 'Edit Category' : 'Add Category' }}</h3>
            <button class="btn-icon border-none" (click)="closeModal()"><span class="material-icons-round">close</span></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="catForm" (submit)="onSubmit()" class="auth-form">
              <div class="form-group">
                <label class="form-label">Category Name (EN)</label>
                <input type="text" formControlName="name_en" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Category Name (AR)</label>
                <input type="text" formControlName="name_ar" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Icon Slug (Material Icon name)</label>
                <input type="text" formControlName="icon_slug" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Parent Category</label>
                <select formControlName="parent_id" class="form-control">
                  <option [ngValue]="null">None (Root Category)</option>
                  <option *ngFor="let c of categories()" [value]="c.id">{{ c.name_en }}</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Sort Order</label>
                <input type="number" formControlName="sort_order" class="form-control">
              </div>
              <div class="form-group checkbox-label">
                <input type="checkbox" formControlName="is_active">
                <span>Active Status</span>
              </div>
              <button type="submit" [disabled]="catForm.invalid" class="btn btn-primary w-full">Save Changes</button>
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
export class CategoriesCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  private adminService = inject(AdminService);

  categories = signal<Category[]>([]);
  catForm!: FormGroup;
  isModalOpen = false;
  editingCategoryId: number | null = null;

  ngOnInit(): void {
    this.loadCategories();
    this.catForm = this.fb.group({
      name_en: ['', Validators.required],
      name_ar: ['', Validators.required],
      icon_slug: ['folder', Validators.required],
      parent_id: [null],
      sort_order: [1, Validators.required],
      is_active: [true]
    });
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe(res => this.categories.set(res));
  }

  openAddModal(): void {
    this.editingCategoryId = null;
    this.catForm.reset({ is_active: true, sort_order: 1, icon_slug: 'folder', parent_id: null });
    this.isModalOpen = true;
  }

  openEditModal(cat: Category): void {
    this.editingCategoryId = cat.id;
    this.catForm.patchValue({
      name_en: cat.name_en,
      name_ar: cat.name_ar,
      icon_slug: cat.icon_slug,
      parent_id: cat.parent_id || null,
      sort_order: cat.sort_order,
      is_active: cat.is_active === 1
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.catForm.invalid) return;

    const val = this.catForm.value;
    const payload = {
      name_en: val.name_en,
      name_ar: val.name_ar,
      icon_slug: val.icon_slug,
      parent_id: val.parent_id ? Number(val.parent_id) : null,
      sort_order: Number(val.sort_order),
      is_active: val.is_active ? 1 : 0
    };

    if (this.editingCategoryId) {
      this.categoryService.updateCategory(this.editingCategoryId, payload).subscribe(res => {
        this.adminService.logAction('category', res.id, 'UPDATE', 1, payload);
        this.loadCategories();
        this.closeModal();
      });
    } else {
      this.categoryService.createCategory(payload).subscribe(res => {
        this.adminService.logAction('category', res.id, 'CREATE', 1, payload);
        this.loadCategories();
        this.closeModal();
      });
    }
  }

  deleteCategory(id: number): void {
    if (confirm('Are you sure you want to delete this category?')) {
      this.categoryService.deleteCategory(id).subscribe(() => {
        this.adminService.logAction('category', id, 'DELETE', 1);
        this.loadCategories();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
