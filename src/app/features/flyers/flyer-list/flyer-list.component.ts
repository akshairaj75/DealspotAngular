import { Component, inject, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FlyerService } from '../../../core/services/flyer.service';
import { CityService } from '../../../core/services/city.service';
import { TranslationService } from '../../../core/services/translation.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Flyer } from '../../../core/models';

@Component({
  selector: 'app-flyer-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslatePipe],
  templateUrl: './flyer-list.component.html',
  styleUrls: ['./flyer-list.component.css']
})
export class FlyerListComponent implements OnInit {
  private flyerService = inject(FlyerService);
  cityService = inject(CityService);
  translationService = inject(TranslationService);

  currentLang = this.translationService.currentLang;

  flyers = signal<Flyer[]>([]);
  searchQuery = '';
  loading = false;

  constructor() {
    // Monitor global city changes to update flyers reactively
    effect(() => {
      const city = this.cityService.selectedCity();
      this.loadFlyers(city?.id);
    });
  }

  ngOnInit(): void {}

  loadFlyers(cityId?: number): void {
    this.loading = true;
    this.flyerService.getFlyers(cityId).subscribe({
      next: (res) => {
        this.flyers.set(res);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getFilteredFlyers(): Flyer[] {
    let list = this.flyers();

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(f => 
        f.title_en.toLowerCase().includes(q) || 
        f.title_ar.toLowerCase().includes(q) ||
        f.store?.name_en.toLowerCase().includes(q) ||
        f.store?.name_ar.toLowerCase().includes(q)
      );
    }

    return list;
  }
}
