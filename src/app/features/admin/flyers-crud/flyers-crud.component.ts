import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FlyerService } from '../../../core/services/flyer.service';
import { StoreService } from '../../../core/services/store.service';
import { CityService } from '../../../core/services/city.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Flyer, Store, City } from '../../../core/models';

@Component({
  selector: 'app-flyers-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './flyers-crud.component.html',
  styleUrls: ['./flyers-crud.component.css']
})
export class FlyersCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private flyerService = inject(FlyerService);
  private storeService = inject(StoreService);
  private cityService = inject(CityService);
  private adminService = inject(AdminService);

  flyers = signal<Flyer[]>([]);
  stores = signal<Store[]>([]);
  cities = signal<City[]>([]);
  
  flyerForm!: FormGroup;
  isModalOpen = false;
  editingFlyerId: number | null = null;

  ngOnInit(): void {
    this.loadFlyers();
    this.storeService.getStores().subscribe(res => this.stores.set(res));
    this.cityService.getCities().subscribe(res => this.cities.set(res));

    this.flyerForm = this.fb.group({
      title_en: ['', Validators.required],
      title_ar: ['', Validators.required],
      store_id: ['', Validators.required],
      city_id: ['', Validators.required],
      cover_image_url: ['', Validators.required],
      pdf_url: [''],
      valid_from: ['', Validators.required],
      valid_until: ['', Validators.required],
      is_active: [true]
    });
  }

  loadFlyers(): void {
    this.flyerService.getFlyers().subscribe(res => this.flyers.set(res));
  }

  openAddModal(): void {
    this.editingFlyerId = null;
    this.flyerForm.reset({ is_active: true });
    this.isModalOpen = true;
  }

  openEditModal(f: Flyer): void {
    this.editingFlyerId = f.id;
    this.flyerForm.patchValue({
      title_en: f.title_en,
      title_ar: f.title_ar,
      store_id: f.store_id,
      city_id: f.city_id,
      cover_image_url: f.cover_image_url,
      pdf_url: f.pdf_url || '',
      valid_from: f.valid_from,
      valid_until: f.valid_until,
      is_active: f.is_active === 1
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.flyerForm.invalid) return;

    const val = this.flyerForm.value;
    const payload = {
      title_en: val.title_en,
      title_ar: val.title_ar,
      store_id: Number(val.store_id),
      city_id: Number(val.city_id),
      cover_image_url: val.cover_image_url,
      pdf_url: val.pdf_url || '',
      total_pages: this.editingFlyerId ? (this.flyers().find(f => f.id === this.editingFlyerId)?.total_pages || 0) : 0,
      valid_from: val.valid_from,
      valid_until: val.valid_until,
      is_active: val.is_active ? 1 : 0
    };

    if (this.editingFlyerId) {
      this.flyerService.updateFlyer(this.editingFlyerId, payload).subscribe(res => {
        this.adminService.logAction('flyer', res.id, 'UPDATE', 1, payload);
        this.loadFlyers();
        this.closeModal();
      });
    } else {
      this.flyerService.createFlyer(payload).subscribe(res => {
        this.adminService.logAction('flyer', res.id, 'CREATE', 1, payload);
        this.loadFlyers();
        this.closeModal();
      });
    }
  }

  deleteFlyer(id: number): void {
    if (confirm('Are you sure you want to delete this flyer and all its catalog pages?')) {
      this.flyerService.deleteFlyer(id).subscribe(() => {
        this.adminService.logAction('flyer', id, 'DELETE', 1);
        this.loadFlyers();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
