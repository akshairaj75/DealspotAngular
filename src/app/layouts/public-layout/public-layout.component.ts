import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { AuthService } from '../../core/services/auth.service';
import { CityService } from '../../core/services/city.service';
import { NotificationService } from '../../core/services/notification.service';
import { TranslationService } from '../../core/services/translation.service';
import { City } from '../../core/models';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule, TranslatePipe],
  templateUrl: './public-layout.component.html',
  styleUrls: ['./public-layout.component.css']
})
export class PublicLayoutComponent {
  authService = inject(AuthService);
  cityService = inject(CityService);
  notificationService = inject(NotificationService);
  translationService = inject(TranslationService);
  router = inject(Router);

  searchQuery = '';
  isProfileOpen = false;
  isCityModalOpen = false;
  
  cities = signal<City[]>([]);
  activeCity = this.cityService.selectedCity;
  currentLang = this.translationService.currentLang;
  
  unreadNotificationsCount = this.notificationService.unreadCount;

  constructor() {
    this.cityService.getCities().subscribe(c => this.cities.set(c));
  }

  toggleProfileDropdown(event: MouseEvent): void {
    event.stopPropagation();
    this.isProfileOpen = !this.isProfileOpen;
  }

  closeDropdowns(): void {
    this.isProfileOpen = false;
  }

  selectCity(city: City): void {
    this.cityService.selectCity(city);
    this.isCityModalOpen = false;
    // Refresh the current route state or notify search filter changes
    const currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentUrl.split('?')[0]]);
    });
  }

  onSearchSubmit(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/offers'], { queryParams: { search: this.searchQuery } });
    }
  }

  toggleLanguage(): void {
    this.translationService.toggleLanguage();
  }

  logout(): void {
    this.authService.logout();
    this.closeDropdowns();
  }
}
