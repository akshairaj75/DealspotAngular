import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Category } from '../models';
import { MOCK_CATEGORIES } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private categoriesList = signal<Category[]>([...MOCK_CATEGORIES]);

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return of(this.categoriesList());
  }

  getCategoryById(id: number): Observable<Category | undefined> {
    return of(this.categoriesList().find(c => c.id === id));
  }

  // Admin CRUD
  createCategory(category: Omit<Category, 'id'>): Observable<Category> {
    const newCategory: Category = {
      ...category,
      id: Math.max(...this.categoriesList().map(c => c.id), 0) + 1
    };
    this.categoriesList.update(list => [...list, newCategory]);
    return of(newCategory);
  }

  updateCategory(id: number, data: Partial<Category>): Observable<Category> {
    this.categoriesList.update(list => list.map(c => c.id === id ? { ...c, ...data } : c));
    return of(this.categoriesList().find(c => c.id === id)!);
  }

  deleteCategory(id: number): Observable<boolean> {
    this.categoriesList.update(list => list.filter(c => c.id !== id));
    return of(true);
  }
}
