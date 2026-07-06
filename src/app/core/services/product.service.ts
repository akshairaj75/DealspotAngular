import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Product, ProductDetail, ProductImage } from '../models';
import { MOCK_PRODUCTS, MOCK_PRODUCT_DETAILS, MOCK_PRODUCT_IMAGES } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productsList = signal<Product[]>([...MOCK_PRODUCTS]);
  private detailsList = signal<ProductDetail[]>([...MOCK_PRODUCT_DETAILS]);
  private imagesList = signal<ProductImage[]>([...MOCK_PRODUCT_IMAGES]);

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    // Populate joins dynamically for frontend preview
    const products = this.productsList().map(p => this.populateProductJoins(p));
    return of(products);
  }

  getProductById(id: number): Observable<Product | undefined> {
    const product = this.productsList().find(p => p.id === id);
    if (product) {
      return of(this.populateProductJoins(product));
    }
    return of(undefined);
  }

  private populateProductJoins(product: Product): Product {
    return {
      ...product,
      details: this.detailsList().filter(d => d.product_id === product.id),
      images: this.imagesList().filter(i => i.product_id === product.id)
    };
  }

  // Admin Product CRUD
  createProduct(product: Omit<Product, 'id'>): Observable<Product> {
    const newProduct: Product = {
      ...product,
      id: Math.max(...this.productsList().map(p => p.id), 0) + 1
    };
    this.productsList.update(list => [...list, newProduct]);
    return of(newProduct);
  }

  updateProduct(id: number, data: Partial<Product>): Observable<Product> {
    this.productsList.update(list => list.map(p => p.id === id ? { ...p, ...data } : p));
    return of(this.productsList().find(p => p.id === id)!);
  }

  deleteProduct(id: number): Observable<boolean> {
    this.productsList.update(list => list.filter(p => p.id !== id));
    this.detailsList.update(list => list.filter(d => d.product_id !== id));
    this.imagesList.update(list => list.filter(i => i.product_id !== id));
    return of(true);
  }

  // Specifications CRUD
  getProductDetails(productId: number): Observable<ProductDetail[]> {
    return of(this.detailsList().filter(d => d.product_id === productId));
  }

  createProductDetail(detail: Omit<ProductDetail, 'id'>): Observable<ProductDetail> {
    const newDetail: ProductDetail = {
      ...detail,
      id: Math.max(...this.detailsList().map(d => d.id), 0) + 1
    };
    this.detailsList.update(list => [...list, newDetail]);
    return of(newDetail);
  }

  updateProductDetail(id: number, data: Partial<ProductDetail>): Observable<ProductDetail> {
    this.detailsList.update(list => list.map(d => d.id === id ? { ...d, ...data } : d));
    return of(this.detailsList().find(d => d.id === id)!);
  }

  deleteProductDetail(id: number): Observable<boolean> {
    this.detailsList.update(list => list.filter(d => d.id !== id));
    return of(true);
  }

  // Product Images CRUD
  getProductImages(productId: number): Observable<ProductImage[]> {
    return of(this.imagesList().filter(i => i.product_id === productId));
  }

  createProductImage(img: Omit<ProductImage, 'id'>): Observable<ProductImage> {
    const newImg: ProductImage = {
      ...img,
      id: Math.max(...this.imagesList().map(i => i.id), 0) + 1
    };
    this.imagesList.update(list => [...list, newImg]);
    return of(newImg);
  }

  deleteProductImage(id: number): Observable<boolean> {
    this.imagesList.update(list => list.filter(i => i.id !== id));
    return of(true);
  }
}
