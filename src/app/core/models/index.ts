// Core Data Models mapping to MySQL Database Schema

export interface City {
  id: number;
  name_en: string;
  name_ar: string;
  region_code: string;
  latitude: number;
  longitude: number;
  is_active: number; // TINYINT
}

export interface Category {
  id: number;
  parent_id?: number | null;
  name_en: string;
  name_ar: string;
  icon_slug: string;
  sort_order: number;
  is_active: number;
}

export interface AdminUser {
  id: number;
  full_name: string;
  email: string;
  password_hash?: string;
  role: 'admin' | 'superadmin' | 'editor';
  is_active: number;
  last_login_at?: string;
}

export interface Store {
  id: number;
  city_id: number;
  category_id: number;
  name_en: string;
  name_ar: string;
  logo_url: string;
  vat_number?: string;
  cr_number?: string;
  is_verified: number;
  is_active: number;
  
  // Joins
  city?: City;
  category?: Category;
  branches_count?: number;
}

export interface StoreBranch {
  id: number;
  store_id: number;
  city_id: number;
  branch_name: string;
  latitude: number;
  longitude: number;
  open_time: string; // TIME format e.g. "08:00:00"
  close_time: string; // TIME format e.g. "22:00:00"
  is_active: number;
  
  // Joins
  store?: Store;
  city?: City;
}

export interface Product {
  id: number; // BIGINT
  category_id: number;
  brand: string;
  brand_ar: string;
  sku: string;
  barcode: string;
  name_en: string;
  name_ar: string;
  description_en?: string;
  description_ar?: string;
  primary_image_url: string;
  unit: 'pcs' | 'kg' | 'g' | 'l' | 'ml' | 'pack' | 'box';
  unit_size: number;
  is_active: number;

  // Joins
  category?: Category;
  details?: ProductDetail[];
  images?: ProductImage[];
}

export interface ProductDetail {
  id: number;
  product_id: number;
  attr_key_en: string;
  attr_key_ar: string;
  attr_value_en: string;
  attr_value_ar: string;
  sort_order: number;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  alt_text_en?: string;
  alt_text_ar?: string;
  sort_order: number;
  is_primary: number;
}

export interface Offer {
  id: number; // BIGINT
  store_id: number;
  product_id?: number | null;
  category_id: number;
  city_id: number;
  title_en: string;
  title_ar: string;
  original_price: number;
  offer_price: number;
  discount_pct: number;
  badge_type: 'BOGO' | 'PROMO' | 'FLASH' | 'FEATURED' | 'NONE' | string;
  valid_from: string; // DATE format "YYYY-MM-DD"
  valid_until: string; // DATE format "YYYY-MM-DD"
  is_featured: number;
  is_flash: number;
  is_active: number;
  view_count: number;
  save_count: number;

  // Joins
  store?: Store;
  product?: Product;
  category?: Category;
  city?: City;
  images?: OfferImage[];
  isSaved?: boolean; // dynamic field for active user
}

export interface OfferImage {
  id: number;
  offer_id: number;
  image_url: string;
  sort_order: number;
}

export interface Flyer {
  id: number;
  store_id: number;
  city_id: number;
  title_en: string;
  title_ar: string;
  cover_image_url: string;
  pdf_url?: string;
  total_pages: number;
  valid_from: string;
  valid_until: string;
  is_active: number;
  view_count: number;

  // Joins
  store?: Store;
  city?: City;
  pages?: FlyerPage[];
}

export interface FlyerPage {
  id: number;
  flyer_id: number;
  page_number: number;
  image_url: string;
  thumb_url: string;
}

export interface User {
  id: number;
  city_id?: number | null;
  full_name: string;
  email: string;
  phone?: string;
  preferred_lang: 'en' | 'ar';
  fcm_token?: string;
  apns_token?: string;
  email_verified: number;
  phone_verified: number;
  is_active: number;
}

export interface UserDevice {
  id: number;
  user_id: number;
  platform: 'ios' | 'android' | 'web';
  device_token: string;
  device_model?: string;
  app_version?: string;
  locale?: string;
  is_active: number;
}

export interface SavedOffer {
  id: number;
  user_id: number;
  offer_id: number;
  saved_at: string;
  
  // Joins
  offer?: Offer;
}

export interface StoreFollow {
  id: number;
  user_id: number;
  store_id: number;
  followed_at: string;

  // Joins
  store?: Store;
}

export interface CouponCode {
  id: number;
  offer_id?: number | null;
  store_id?: number | null;
  product_id?: number | null;
  code: string;
  max_uses?: number;
  used_count: number;
  discount_type: 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING';
  discount_value: number;
  min_cart_value?: number;
  valid_from: string;
  valid_until: string;
  is_active: number;

  // Joins
  offer?: Offer;
  store?: Store;
  product?: Product;
}

export interface Notification {
  id: number;
  user_id: number;
  type: 'offer' | 'flyer' | 'system' | 'coupon' | string;
  channel: 'push' | 'email' | 'in_app' | string;
  title_en: string;
  title_ar: string;
  ref_id?: number;
  ref_type?: string;
  deep_link?: string;
  is_read: number;
  sent_at: string;
}

export interface AuditLog {
  id: number;
  entity_type: string;
  entity_id: number;
  action: string;
  performed_by: number;
  ip_address?: string;
  payload?: any;
  created_at: string;
}
