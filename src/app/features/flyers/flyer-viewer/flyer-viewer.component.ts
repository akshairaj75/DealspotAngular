import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FlyerService } from '../../../core/services/flyer.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { Flyer, FlyerPage } from '../../../core/models';

@Component({
  selector: 'app-flyer-viewer',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './flyer-viewer.component.html',
  styleUrls: ['./flyer-viewer.component.css']
})
export class FlyerViewerComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private flyerService = inject(FlyerService);

  flyer = signal<Flyer | undefined>(undefined);
  pages = signal<FlyerPage[]>([]);
  currentPageIndex = signal<number>(0);
  
  loading = true;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      if (id) {
        this.loadFlyer(id);
      }
    });
  }

  private loadFlyer(id: number): void {
    this.loading = true;
    this.flyerService.getFlyerById(id).subscribe({
      next: (data) => {
        if (!data) {
          this.loading = false;
          return;
        }
        this.flyer.set(data);
        this.pages.set(data.pages || []);
        this.currentPageIndex.set(0);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getCurrentPage(): FlyerPage | undefined {
    return this.pages()[this.currentPageIndex()];
  }

  nextPage(): void {
    if (this.currentPageIndex() < this.pages().length - 1) {
      this.currentPageIndex.update(idx => idx + 1);
    }
  }

  prevPage(): void {
    if (this.currentPageIndex() > 0) {
      this.currentPageIndex.update(idx => idx - 1);
    }
  }

  jumpToPage(index: number): void {
    if (index >= 0 && index < this.pages().length) {
      this.currentPageIndex.set(index);
    }
  }
}
