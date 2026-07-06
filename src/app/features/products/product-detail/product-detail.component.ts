import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { OfferService } from '../../../core/services/offer.service';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Product, Offer } from '../../../core/models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private offerService = inject(OfferService);
  translationService = inject(TranslationService);

  currentLang = this.translationService.currentLang;

  product = signal<Product | undefined>(undefined);
  relatedOffers = signal<Offer[]>([]);
  activeImage = signal<string>('');
  loading = true;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      if (id) {
        this.loadProductDetails(id);
      }
    });
  }

  private loadProductDetails(id: number): void {
    this.loading = true;
    this.productService.getProductById(id).subscribe({
      next: (prod) => {
        if (!prod) {
          this.loading = false;
          return;
        }
        this.product.set(prod);
        this.activeImage.set(prod.primary_image_url || '');

        // Fetch related offers featuring this product
        this.offerService.getOffers().subscribe(offers => {
          const matched = offers.filter(o => o.product_id === prod.id);
          this.relatedOffers.set(matched);
        });

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
