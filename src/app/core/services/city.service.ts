import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { City } from '../models';
import { MOCK_CITIES } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class CityService {
  private citiesList = signal<City[]>([...MOCK_CITIES]);
  private selectedCitySignal = signal<City | null>(null);

  readonly selectedCity = this.selectedCitySignal.asReadonly();

  constructor(private http: HttpClient) {
    // Read cached selected city
    const saved = localStorage.getItem('dealspot_selected_city');
    if (saved) {
      try {
        const city = JSON.parse(saved);
        this.selectedCitySignal.set(city);
      } catch (e) {}
    } else {
      // Default to Riyadh
      const riyadh = this.citiesList().find(c => c.id === 1) || this.citiesList()[0];
      if (riyadh) this.selectCity(riyadh);
    }
  }

  selectCity(city: City): void {
    this.selectedCitySignal.set(city);
    localStorage.setItem('dealspot_selected_city', JSON.stringify(city));
  }

  getCities(): Observable<City[]> {
    return of(this.citiesList());
  }

  getCityById(id: number): Observable<City | undefined> {
    return of(this.citiesList().find(c => c.id === id));
  }

  // Admin CRUD
  createCity(city: Omit<City, 'id'>): Observable<City> {
    const newCity: City = {
      ...city,
      id: Math.max(...this.citiesList().map(c => c.id), 0) + 1
    };
    this.citiesList.update(list => [...list, newCity]);
    return of(newCity);
  }

  updateCity(id: number, data: Partial<City>): Observable<City> {
    this.citiesList.update(list => list.map(c => {
      if (c.id === id) {
        const updated = { ...c, ...data };
        if (this.selectedCity()?.id === id) {
          this.selectCity(updated);
        }
        return updated;
      }
      return c;
    }));
    return of(this.citiesList().find(c => c.id === id)!);
  }

  deleteCity(id: number): Observable<boolean> {
    this.citiesList.update(list => list.filter(c => c.id !== id));
    return of(true);
  }
}
