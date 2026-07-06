import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FlyerService } from '../../../core/services/flyer.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Flyer, FlyerPage } from '../../../core/models';

@Component({
  selector: 'app-flyer-pages-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslatePipe],
  template: `
    <div class="crud-container">
      <div class="crud-header">
        <div>
          <a [routerLink]="['/admin/flyers']" class="btn-outline btn" style="padding:6px 12px; font-size:12px; margin-bottom:10px; display:inline-flex">
            <span class="material-icons-round">arrow_back</span>
            <span>Back to Flyers</span>
          </a>
          <h2>Scanned Booklet Pages: {{ flyer()?.title_en }}</h2>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()">
          <span class="material-icons-round">add</span>
          <span>Add Catalog Page</span>
        </button>
      </div>

      <!-- Scanned page sheets Grid -->
      <div class="images-crud-grid" style="margin-top:20px;">
        <div class="image-crud-card card" *ngFor="let page of pages()">
          <div class="img-preview" style="height: 200px;">
            <img [src]="page.image_url" alt="flyer page preview">
            <span class="badge badge-featured page-num-badge">Page {{ page.page_number }}</span>
          </div>
          <div class="img-meta">
            <p>Page number: <strong>{{ page.page_number }}</strong></p>
            <p style="font-size:10px; color:var(--text-muted); word-break: break-all;">Thumb: {{ page.thumb_url }}</p>
          </div>
          <div class="img-footer">
            <button class="btn btn-outline btn-icon-only text-danger" (click)="deletePage(page.id)" title="Delete flyer page">
              <span class="material-icons-round">delete</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Modal -->
      <div class="modal-backdrop" *ngIf="isModalOpen" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Add Scanned Flyer Page</h3>
            <button class="btn-icon border-none" (click)="closeModal()"><span class="material-icons-round">close</span></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="pageForm" (submit)="onSubmit()" class="auth-form">
              <div class="form-group">
                <label class="form-label">Page Image URL</label>
                <input type="text" formControlName="image_url" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Thumbnail Image URL</label>
                <input type="text" formControlName="thumb_url" class="form-control">
              </div>
              <div class="form-group">
                <label class="form-label">Page Number</label>
                <input type="number" formControlName="page_number" class="form-control">
              </div>
              <button type="submit" [disabled]="pageForm.invalid" class="btn btn-primary w-full">Save Changes</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .crud-container { display: flex; flex-direction: column; gap: 20px; }
    .crud-header { display: flex; justify-content: space-between; align-items: center; }
    .images-crud-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
    .image-crud-card { display: flex; flex-direction: column; overflow: hidden; }
    .img-preview { height: 160px; overflow: hidden; position: relative; background: #f1f5f9; display: flex; align-items: center; justify-content: center; }
    .img-preview img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .page-num-badge { position: absolute; top: 10px; right: 10px; }
    .img-meta { padding: 12px; font-size: 12px; flex: 1; display: flex; flex-direction: column; gap: 4px; }
    .img-footer { padding: 10px 12px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; }
    .w-full { width: 100%; }
    .border-none { border: none; }
  `]
})
export class FlyerPagesCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private flyerService = inject(FlyerService);
  private adminService = inject(AdminService);

  flyer = signal<Flyer | undefined>(undefined);
  pages = signal<FlyerPage[]>([]);
  
  pageForm!: FormGroup;
  isModalOpen = false;
  flyerId!: number;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.flyerId = Number(params.get('id'));
      if (this.flyerId) {
        this.flyerService.getFlyerById(this.flyerId).subscribe(f => this.flyer.set(f));
        this.loadPages();
      }
    });

    this.pageForm = this.fb.group({
      image_url: ['', Validators.required],
      thumb_url: ['', Validators.required],
      page_number: [1, Validators.required]
    });
  }

  loadPages(): void {
    this.flyerService.getFlyerPages(this.flyerId).subscribe(res => this.pages.set(res));
  }

  openAddModal(): void {
    this.pageForm.reset({
      page_number: this.pages().length + 1,
      image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=60',
      thumb_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&auto=format&fit=crop&q=60'
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.pageForm.invalid) return;

    const val = this.pageForm.value;
    const payload = {
      flyer_id: this.flyerId,
      image_url: val.image_url,
      thumb_url: val.thumb_url,
      page_number: Number(val.page_number)
    };

    this.flyerService.createFlyerPage(payload).subscribe(res => {
      this.adminService.logAction('flyer_page', res.id, 'CREATE', 1, payload);
      this.loadPages();
      this.closeModal();
    });
  }

  deletePage(id: number): void {
    if (confirm('Are you sure you want to delete this page sheet?')) {
      this.flyerService.deleteFlyerPage(id).subscribe(() => {
        this.adminService.logAction('flyer_page', id, 'DELETE', 1);
        this.loadPages();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
