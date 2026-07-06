import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OfferService } from '../../../core/services/offer.service';
import { StoreService } from '../../../core/services/store.service';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { CityService } from '../../../core/services/city.service';
import { AdminService } from '../../../core/services/admin.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Offer, Store, Product, Category, City } from '../../../core/models';

@Component({
  selector: 'app-offers-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslatePipe],
  templateUrl: './offers-crud.component.html',
  styleUrls: ['./offers-crud.component.css']
})
export class OffersCrudComponent implements OnInit {
  private fb = inject(FormBuilder);
  private offerService = inject(OfferService);
  private storeService = inject(StoreService);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private cityService = inject(CityService);
  private adminService = inject(AdminService);

  offers = signal<Offer[]>([]);
  stores = signal<Store[]>([]);
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  cities = signal<City[]>([]);
  
  offerForm!: FormGroup;
  isModalOpen = false;
  editingOfferId: number | null = null;

  ngOnInit(): void {
    this.loadOffers();
    this.storeService.getStores().subscribe(res => this.stores.set(res));
    this.productService.getProducts().subscribe(res => this.products.set(res));
    this.categoryService.getCategories().subscribe(res => this.categories.set(res));
    this.cityService.getCities().subscribe(res => this.cities.set(res));

    this.offerForm = this.fb.group({
      title_en: ['', Validators.required],
      title_ar: ['', Validators.required],
      store_id: ['', Validators.required],
      product_id: [null],
      category_id: ['', Validators.required],
      city_id: ['', Validators.required],
      original_price: [0, [Validators.required, Validators.min(0)]],
      offer_price: [0, [Validators.required, Validators.min(0)]],
      discount_pct: [{ value: 0, disabled: true }],
      badge_type: ['NONE', Validators.required],
      valid_from: ['', Validators.required],
      valid_until: ['', Validators.required],
      is_featured: [false],
      is_flash: [false],
      is_active: [true]
    });

    // Auto-calculate discount percentage
    this.offerForm.valueChanges.subscribe(val => {
      const orig = Number(val.original_price);
      const offer = Number(val.offer_price);
      if (orig > 0 && offer >= 0 && offer <= orig) {
        const pct = Math.round(((orig - offer) / orig) * 100);
        this.offerForm.get('discount_pct')?.setValue(pct, { emitEvent: false });
      } else {
        this.offerForm.get('discount_pct')?.setValue(0, { emitEvent: false });
      }
    });
  }

  loadOffers(): void {
    this.offerService.getOffers().subscribe(res => this.offers.set(res));
  }

  openAddModal(): void {
    this.editingOfferId = null;
    this.offerForm.reset({
      original_price: 0,
      offer_price: 0,
      discount_pct: 0,
      badge_type: 'NONE',
      is_active: true,
      is_flash: false,
      is_featured: false,
      product_id: null
    });
    this.isModalOpen = true;
  }

  openEditModal(o: Offer): void {
    this.editingOfferId = o.id;
    this.offerForm.patchValue({
      title_en: o.title_en,
      title_ar: o.title_ar,
      store_id: o.store_id,
      product_id: o.product_id || null,
      category_id: o.category_id,
      city_id: o.city_id,
      original_price: o.original_price,
      offer_price: o.offer_price,
      badge_type: o.badge_type,
      valid_from: o.valid_from,
      valid_until: o.valid_until,
      is_featured: o.is_featured === 1,
      is_flash: o.is_flash === 1,
      is_active: o.is_active === 1
    });
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  onSubmit(): void {
    if (this.offerForm.invalid) return;

    const val = this.offerForm.getRawValue();
    const payload = {
      title_en: val.title_en,
      title_ar: val.title_ar,
      store_id: Number(val.store_id),
      product_id: val.product_id ? Number(val.product_id) : null,
      category_id: Number(val.category_id),
      city_id: Number(val.city_id),
      original_price: Number(val.original_price),
      offer_price: Number(val.offer_price),
      discount_pct: Number(val.discount_pct),
      badge_type: val.badge_type,
      valid_from: val.valid_from,
      valid_until: val.valid_until,
      is_featured: val.is_featured ? 1 : 0,
      is_flash: val.is_flash ? 1 : 0,
      is_active: val.is_active ? 1 : 0
    };

    if (this.editingOfferId) {
      this.offerService.updateOffer(this.editingOfferId, payload).subscribe(res => {
        this.adminService.logAction('offer', res.id, 'UPDATE', 1, payload);
        this.loadOffers();
        this.closeModal();
      });
    } else {
      this.offerService.createOffer(payload).subscribe(res => {
        this.adminService.logAction('offer', res.id, 'CREATE', 1, payload);
        this.loadOffers();
        this.closeModal();
      });
    }
  }

  deleteOffer(id: number): void {
    if (confirm('Are you sure you want to delete this offer?')) {
      this.offerService.deleteOffer(id).subscribe(() => {
        this.adminService.logAction('offer', id, 'DELETE', 1);
        this.loadOffers();
      });
    }
  }
}
export { TranslationService } from '../../../core/services/translation.service';
