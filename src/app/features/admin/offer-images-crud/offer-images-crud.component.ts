import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OfferService } from '../../../core/services/offer.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Offer, OfferImage } from '../../../core/models';

@Component({
  selector: 'app-offer-images-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <div>
          <a [routerLink]="['/admin/offers']" class="btn-outline btn" style="padding:6px 12px; font-size:12px; margin-bottom:10px; display:inline-flex">
            <span class="material-icons-round">arrow_back</span>
            <span>Back to Offers</span>
          </a>
          <h2>Deal Images: {{ offer()?.title_en }}</h2>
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
          </div>
          <div class="img-meta">
            <p>Sort Order: <strong>{{ img.sort_order }}</strong></p>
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
            <h3>Add Deal Slide Image</h3>
            <button class="btn-icon border-none" (click)="closeModal()"><span class="material-icons-round">close</span></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="imageForm" (submit)="onSubmit()" class="auth-form">
              <div class="form-group">
                <label class="form-label">Image URL</label>
                <input type="text" formControlName="image_url" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Sort Order</label>
                <input type="number" formControlName="sort_order" class="form-control">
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
    .img-meta { padding: 12px; font-size: 12px; flex: 1; }
    .img-footer { padding: 10px 12px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; }
    .w-full { width: 100%; }
    .border-none { border: none; }
  `]
})
export class OfferImagesCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private offerService = inject(OfferService);
  private adminService = inject(AdminService);

  offer = signal<Offer | undefined>(undefined);
  images = signal<OfferImage[]>([]);
  
  imageForm!: FormGroup;
  isModalOpen = false;
  offerId!: number;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.offerId = Number(params.get('id'));
      if (this.offerId) {
        this.offerService.getOfferById(this.offerId).subscribe(o => this.offer.set(o));
        this.loadImages();
      }
    });

    this.imageForm = this.fb.group({
      image_url: ['', Validators.required],
      sort_order: [1, Validators.required]
    });
  }

  loadImages(): void {
    this.offerService.getOfferImages(this.offerId).subscribe(res => this.images.set(res));
  }

  openAddModal(): void {
    this.imageForm.reset({ sort_order: this.images().length + 1 });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.imageForm.invalid) return;

    const val = this.imageForm.value;
    const payload = {
      offer_id: this.offerId,
      image_url: val.image_url,
      sort_order: Number(val.sort_order)
    };

    this.offerService.createOfferImage(payload).subscribe(res => {
      this.adminService.logAction('offer_image', res.id, 'CREATE', 1, payload);
      this.loadImages();
      this.closeModal();
    });
  }

  deleteImage(id: number): void {
    if (confirm('Are you sure you want to delete this image?')) {
      this.offerService.deleteOfferImage(id).subscribe(() => {
        this.adminService.logAction('offer_image', id, 'DELETE', 1);
        this.loadImages();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
