import { Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, of } from "rxjs";
import { CouponCode } from "../models";
import {
  MOCK_COUPONS,
  MOCK_STORES,
  MOCK_PRODUCTS,
  MOCK_OFFERS,
} from "./mock-data";

@Injectable({
  providedIn: "root",
})
export class CouponService {
  private couponsList = signal<CouponCode[]>([...MOCK_COUPONS]);

  constructor(private http: HttpClient) {}

  getCoupons(): Observable<CouponCode[]> {
    const list = this.couponsList().map((c) => this.populateCouponJoins(c));
    return of(list);
  }

  getCouponById(id: number): Observable<CouponCode | undefined> {
    const coupon = this.couponsList().find((c) => c.id === id);
    if (coupon) {
      return of(this.populateCouponJoins(coupon));
    }
    return of(undefined);
  }

  getCouponsByStore(storeId: number): Observable<CouponCode[]> {
    const list = this.couponsList()
      .filter((c) => c.store_id === storeId)
      .map((c) => this.populateCouponJoins(c));
    return of(list);
  }

  private populateCouponJoins(coupon: CouponCode): CouponCode {
    const store = MOCK_STORES.find((s) => s.id === coupon.store_id);
    const product = MOCK_PRODUCTS.find((p) => p.id === coupon.product_id);
    const offer = MOCK_OFFERS.find((o) => o.id === coupon.offer_id);

    return {
      ...coupon,
      store,
      product,
      offer,
    };
  }

  // Admin CRUD
  createCoupon(
    coupon: Omit<CouponCode, "id" | "used_count">,
  ): Observable<CouponCode> {
    const newCoupon: CouponCode = {
      ...coupon,
      id: Math.max(...this.couponsList().map((c) => c.id), 0) + 1,
      used_count: 0,
    };
    this.couponsList.update((list) => [...list, newCoupon]);
    return of(newCoupon);
  }

  updateCoupon(id: number, data: Partial<CouponCode>): Observable<CouponCode> {
    this.couponsList.update((list) =>
      list.map((c) => (c.id === id ? { ...c, ...data } : c)),
    );
    return of(this.couponsList().find((c) => c.id === id)!);
  }

  deleteCoupon(id: number): Observable<boolean> {
    this.couponsList.update((list) => list.filter((c) => c.id !== id));
    return of(true);
  }
}
