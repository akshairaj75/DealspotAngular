import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Product, ProductImage } from '../../../core/models';

@Component({
  selector: 'app-product-images-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <div>
          <a [routerLink]="['/admin/products']" class="btn-outline btn" style="padding:6px 12px; font-size:12px; margin-bottom:10px; display:inline-flex">
            <span class="material-icons-round">arrow_back</span>
            <span>Back to Products</span>
          </a>
          <h2>Manage Image Gallery: {{ product()?.name_en }}</h2>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()">
          <span class="material-icons-round">add</span>
          <span>Add Image</span>
        </button>
      </div>

      <!-- Images Grid -->
      <div class="images-crud-grid" style="margin-top:20px;">
        <div class="image-crud-card card" *ngFor="let img of images()">
          <div class="img-preview">
            <img [src]="img.image_url" alt="preview">
            <span class="badge badge-featured primary-img-badge" *ngIf="img.is_primary === 1">Primary Cover</span>
          </div>
          <div class="img-meta">
            <p>Sort Order: <strong>{{ img.sort_order }}</strong></p>
            <p *ngIf="img.alt_text_en">Alt: <em>{{ img.alt_text_en }}</em></p>
          </div>
          <div class="img-footer">
            <button class="btn btn-outline btn-icon-only text-danger" (click)="deleteImage(img.id)" title="Delete image">
              <span class="material-icons-round">delete</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Modal -->
      <div class="modal-backdrop" *ngIf="isModalOpen" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Add Product Image</h3>
            <button class="btn-icon border-none" (click)="closeModal()"><span class="material-icons-round">close</span></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="imageForm" (submit)="onSubmit()" class="auth-form">
              <div class="form-group">
                <label class="form-label">Image URL</label>
                <input type="text" formControlName="image_url" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Alt Text (English)</label>
                <input type="text" formControlName="alt_text_en" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Alt Text (Arabic)</label>
                <input type="text" formControlName="alt_text_ar" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Sort Order</label>
                <input type="number" formControlName="sort_order" class="form-control">
              </div>
              <div class="form-group checkbox-label">
                <input type="checkbox" formControlName="is_primary">
                <span>Set as primary cover image</span>
              </div>
              <button type="submit" [disabled]="imageForm.invalid" class="btn btn-primary w-full">Save Changes</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .crud-container { display: flex; flex-direction: column; gap: 20px; }
    .crud-header { display: flex; justify-content: space-between; align-items: center; }
    .images-crud-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
    .image-crud-card { display: flex; flex-direction: column; overflow: hidden; }
    .img-preview { height: 160px; overflow: hidden; position: relative; background: #f1f5f9; display: flex; align-items: center; justify-content: center; }
    .img-preview img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .primary-img-badge { position: absolute; top: 10px; right: 10px; }
    .img-meta { padding: 12px; font-size: 12px; flex: 1; display: flex; flex-direction: column; gap: 4px; }
    .img-footer { padding: 10px 12px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; }
    .w-full { width: 100%; }
    .border-none { border: none; }
  `]
})
export class ProductImagesCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private adminService = inject(AdminService);

  product = signal<Product | undefined>(undefined);
  images = signal<ProductImage[]>([]);
  
  imageForm!: FormGroup;
  isModalOpen = false;
  productId!: number;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.productId = Number(params.get('id'));
      if (this.productId) {
        this.productService.getProductById(this.productId).subscribe(p => this.product.set(p));
        this.loadImages();
      }
    });

    this.imageForm = this.fb.group({
      image_url: ['', Validators.required],
      alt_text_en: [''],
      alt_text_ar: [''],
      sort_order: [1, Validators.required],
      is_primary: [false]
    });
  }

  loadImages(): void {
    this.productService.getProductImages(this.productId).subscribe(res => this.images.set(res));
  }

  openAddModal(): void {
    this.imageForm.reset({ sort_order: this.images().length + 1, is_primary: false });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.imageForm.invalid) return;

    const val = this.imageForm.value;
    const payload = {
      product_id: this.productId,
      image_url: val.image_url,
      alt_text_en: val.alt_text_en || '',
      alt_text_ar: val.alt_text_ar || '',
      sort_order: Number(val.sort_order),
      is_primary: val.is_primary ? 1 : 0
    };

    this.productService.createProductImage(payload).subscribe(res => {
      this.adminService.logAction('product_image', res.id, 'CREATE', 1, payload);
      this.loadImages();
      this.closeModal();
    });
  }

  deleteImage(id: number): void {
    if (confirm('Are you sure you want to delete this image?')) {
      this.productService.deleteProductImage(id).subscribe(() => {
        this.adminService.logAction('product_image', id, 'DELETE', 1);
        this.loadImages();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
