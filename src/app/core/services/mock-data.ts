import { City, Category, Store, StoreBranch, Product, ProductDetail, ProductImage, Offer, OfferImage, Flyer, FlyerPage, CouponCode, Notification, AuditLog } from '../models';

export const MOCK_CITIES: City[] = [
  { id: 1, name_en: 'Riyadh', name_ar: 'الرياض', region_code: 'RUH', latitude: 24.7136, longitude: 46.6753, is_active: 1 },
  { id: 2, name_en: 'Jeddah', name_ar: 'جدة', region_code: 'JED', latitude: 21.5433, longitude: 39.1728, is_active: 1 },
  { id: 3, name_en: 'Dammam', name_ar: 'الدمام', region_code: 'DMM', latitude: 26.4207, longitude: 50.0888, is_active: 1 },
  { id: 4, name_en: 'Mecca', name_ar: 'مكة المكرمة', region_code: 'MAK', latitude: 21.3891, longitude: 39.8579, is_active: 1 },
  { id: 5, name_en: 'Medina', name_ar: 'المدينة المنورة', region_code: 'MED', latitude: 24.4672, longitude: 39.6111, is_active: 1 }
];

export const MOCK_CATEGORIES: Category[] = [
  { id: 1, parent_id: null, name_en: 'Supermarkets', name_ar: 'السوبرماركت', icon_slug: 'local_grocery_store', sort_order: 1, is_active: 1 },
  { id: 2, parent_id: null, name_en: 'Electronics', name_ar: 'الإلكترونيات', icon_slug: 'devices', sort_order: 2, is_active: 1 },
  { id: 3, parent_id: null, name_en: 'Restaurants', name_ar: 'المطاعم', icon_slug: 'restaurant', sort_order: 3, is_active: 1 },
  { id: 4, parent_id: null, name_en: 'Fashion', name_ar: 'الأزياء', icon_slug: 'checkroom', sort_order: 4, is_active: 1 },
  { id: 5, parent_id: null, name_en: 'Home & Furniture', name_ar: 'المنزل والأثاث', icon_slug: 'chair', sort_order: 5, is_active: 1 }
];

export const MOCK_STORES: Store[] = [
  { id: 1, city_id: 1, category_id: 1, name_en: 'Panda Hypermarket', name_ar: 'هايبر بنده', logo_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=150&auto=format&fit=crop&q=60', vat_number: '300012345600003', cr_number: '1010123456', is_verified: 1, is_active: 1 },
  { id: 2, city_id: 1, category_id: 1, name_en: 'Lulu Hypermarket', name_ar: 'لولو هايبرماركت', logo_url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=150&auto=format&fit=crop&q=60', vat_number: '300098765400003', cr_number: '1010987654', is_verified: 1, is_active: 1 },
  { id: 3, city_id: 1, category_id: 2, name_en: 'Jarir Bookstore', name_ar: 'مكتبة جرير', logo_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=150&auto=format&fit=crop&q=60', vat_number: '300055555500003', cr_number: '1010555555', is_verified: 1, is_active: 1 },
  { id: 4, city_id: 2, category_id: 3, name_en: 'Albaik', name_ar: 'البيك', logo_url: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=150&auto=format&fit=crop&q=60', vat_number: '300066666600003', cr_number: '4030666666', is_verified: 1, is_active: 1 },
  { id: 5, city_id: 1, category_id: 5, name_en: 'IKEA KSA', name_ar: 'ايكيا السعودية', logo_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=150&auto=format&fit=crop&q=60', vat_number: '300077777700003', cr_number: '1010777777', is_verified: 1, is_active: 1 }
];

export const MOCK_BRANCHES: StoreBranch[] = [
  { id: 1, store_id: 1, city_id: 1, branch_name: 'Olaya District, Riyadh', latitude: 24.7089, longitude: 46.6749, open_time: '08:00:00', close_time: '23:59:00', is_active: 1 },
  { id: 2, store_id: 1, city_id: 2, branch_name: 'Tahlia Street, Jeddah', latitude: 21.5593, longitude: 39.1628, open_time: '08:00:00', close_time: '23:59:00', is_active: 1 },
  { id: 3, store_id: 2, city_id: 1, branch_name: 'Avenue Mall, Riyadh', latitude: 24.8122, longitude: 46.6311, open_time: '08:00:00', close_time: '23:59:00', is_active: 1 },
  { id: 4, store_id: 3, city_id: 1, branch_name: 'Tahlia Showroom, Riyadh', latitude: 24.6977, longitude: 46.6852, open_time: '09:00:00', close_time: '23:00:00', is_active: 1 },
  { id: 5, store_id: 4, city_id: 2, branch_name: 'Al-Harthy Branch, Jeddah', latitude: 21.5989, longitude: 39.1415, open_time: '11:00:00', close_time: '02:00:00', is_active: 1 }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    category_id: 2,
    brand: 'Apple',
    brand_ar: 'آبل',
    sku: 'APP-IP15P-256',
    barcode: '190199000123',
    name_en: 'iPhone 15 Pro Max 256GB',
    name_ar: 'آيفون ١٥ برو ماكس ٢٥٦ جيجابايت',
    description_en: 'Experience the titanium design, A17 Pro chip, customizable Action button, and the most powerful iPhone camera system ever.',
    description_ar: 'اختبر التصميم المصنوع من التيتانيوم، وشريحة A17 Pro، وزر الإجراءات القابل للتخصيص، ونظام الكاميرا الأكثر قوة في آيفون على الإطلاق.',
    primary_image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&auto=format&fit=crop&q=60',
    unit: 'pcs',
    unit_size: 1,
    is_active: 1
  },
  {
    id: 2,
    category_id: 2,
    brand: 'Samsung',
    brand_ar: 'سامسونج',
    sku: 'SAM-QA65-OLED',
    barcode: '880609000456',
    name_en: 'Samsung 65" OLED 4K Smart TV',
    name_ar: 'تلفزيون سامسونج ذكي ٦٥ بوصة 4K OLED',
    description_en: 'Stunning colors, deepest blacks, and a smooth gaming setup with OLED 4K performance.',
    description_ar: 'ألوان مذهلة، وأعمق درجات اللون الأسود، وإعداد ألعاب سلس مع أداء OLED 4K.',
    primary_image_url: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=300&auto=format&fit=crop&q=60',
    unit: 'pcs',
    unit_size: 1,
    is_active: 1
  },
  {
    id: 3,
    category_id: 1,
    brand: 'Al Shalan',
    brand_ar: 'الشعلان',
    sku: 'SHA-RICE-10KG',
    barcode: '628110000789',
    name_en: 'Al Shalan Punjabi Basmati Rice 10kg',
    name_ar: 'أرز الشعلان بنجابي بسمتي ١٠ كجم',
    description_en: 'High-quality Punjabi basmati rice, perfect for authentic Saudi Kabsa dishes.',
    description_ar: 'أرز بنجابي بسمتي عالي الجودة، مثالي لأطباق الكبسة السعودية الأصيلة.',
    primary_image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&auto=format&fit=crop&q=60',
    unit: 'pack',
    unit_size: 10,
    is_active: 1
  },
  {
    id: 4,
    category_id: 5,
    brand: 'IKEA',
    brand_ar: 'ايكيا',
    sku: 'IKE-BIL-WHT',
    barcode: '402638380001',
    name_en: 'BILLY Bookcase White',
    name_ar: 'بيلي مكتبة كتب بيضاء',
    description_en: 'The classic Billy bookcase, highly versatile, easily customizable, holds hundreds of books.',
    description_ar: 'مكتبة بيلي الكلاسيكية، متعددة الاستخدامات، سهلة التخصيص، تتسع لمئات الكتب.',
    primary_image_url: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=300&auto=format&fit=crop&q=60',
    unit: 'pcs',
    unit_size: 1,
    is_active: 1
  }
];

export const MOCK_PRODUCT_DETAILS: ProductDetail[] = [
  { id: 1, product_id: 1, attr_key_en: 'Screen Size', attr_key_ar: 'حجم الشاشة', attr_value_en: '6.7 inches', attr_value_ar: '٦.٧ بوصة', sort_order: 1 },
  { id: 2, product_id: 1, attr_key_en: 'Storage', attr_key_ar: 'السعة التخزينية', attr_value_en: '256 GB', attr_value_ar: '٢٥٦ جيجابايت', sort_order: 2 },
  { id: 3, product_id: 1, attr_key_en: 'Processor', attr_key_ar: 'المعالج', attr_value_en: 'A17 Pro Chip', attr_value_ar: 'شريحة A17 برو', sort_order: 3 },
  { id: 4, product_id: 3, attr_key_en: 'Grain Type', attr_key_ar: 'نوع الحبة', attr_value_en: 'Long grain basmati', attr_value_ar: 'بسمتي حبة طويلة', sort_order: 1 }
];

export const MOCK_PRODUCT_IMAGES: ProductImage[] = [
  { id: 1, product_id: 1, image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&auto=format&fit=crop&q=60', alt_text_en: 'iPhone 15 Front View', alt_text_ar: 'آيفون ١٥ منظر أمامي', sort_order: 1, is_primary: 1 },
  { id: 2, product_id: 1, image_url: 'https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=300&auto=format&fit=crop&q=60', alt_text_en: 'iPhone 15 Camera close up', alt_text_ar: 'كاميرا آيفون ١٥ عن قرب', sort_order: 2, is_primary: 0 }
];

export const MOCK_OFFERS: Offer[] = [
  {
    id: 1,
    store_id: 3,
    product_id: 1,
    category_id: 2,
    city_id: 1,
    title_en: 'Special iPhone 15 Pro Max Promo Deal',
    title_ar: 'عرض خاص على آيفون ١٥ برو ماكس',
    original_price: 5699,
    offer_price: 4999,
    discount_pct: 12,
    badge_type: 'FEATURED',
    valid_from: '2026-07-01',
    valid_until: '2026-07-15',
    is_featured: 1,
    is_flash: 0,
    is_active: 1,
    view_count: 1420,
    save_count: 532
  },
  {
    id: 2,
    store_id: 1,
    product_id: 3,
    category_id: 1,
    city_id: 1,
    title_en: 'Shalan Punjabi Basmati Rice 10kg Special price',
    title_ar: 'سعر خاص على أرز الشعلان بنجابي بسمتي ١٠ كجم',
    original_price: 92,
    offer_price: 59,
    discount_pct: 35,
    badge_type: 'FLASH',
    valid_from: '2026-07-03',
    valid_until: '2026-07-08',
    is_featured: 1,
    is_flash: 1,
    is_active: 1,
    view_count: 820,
    save_count: 245
  },
  {
    id: 3,
    store_id: 5,
    product_id: 4,
    category_id: 5,
    city_id: 1,
    title_en: 'IKEA BILLY Bookcase Special Discount',
    title_ar: 'تخفيض خاص على مكتبة ايكيا بيلي للكتب',
    original_price: 345,
    offer_price: 245,
    discount_pct: 29,
    badge_type: 'NONE',
    valid_from: '2026-07-01',
    valid_until: '2026-07-31',
    is_featured: 0,
    is_flash: 0,
    is_active: 1,
    view_count: 320,
    save_count: 98
  },
  {
    id: 4,
    store_id: 4,
    product_id: null,
    category_id: 3,
    city_id: 2,
    title_en: 'Buy 1 Double Albaik Chicken Meal Get 1 Free',
    title_ar: 'اشترِ وجبة دجاج البيك المزدوجة واحصل على الأخرى مجاناً',
    original_price: 36,
    offer_price: 18,
    discount_pct: 50,
    badge_type: 'BOGO',
    valid_from: '2026-07-04',
    valid_until: '2026-07-05',
    is_featured: 1,
    is_flash: 1,
    is_active: 1,
    view_count: 4500,
    save_count: 1890
  }
];

export const MOCK_OFFER_IMAGES: OfferImage[] = [
  { id: 1, offer_id: 1, image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&auto=format&fit=crop&q=60', sort_order: 1 },
  { id: 2, offer_id: 2, image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&auto=format&fit=crop&q=60', sort_order: 1 },
  { id: 3, offer_id: 4, image_url: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=300&auto=format&fit=crop&q=60', sort_order: 1 }
];

export const MOCK_FLYERS: Flyer[] = [
  {
    id: 1,
    store_id: 1,
    city_id: 1,
    title_en: 'Panda Weekly Saving Flyer',
    title_ar: 'عروض بنده الأسبوعية للتوفير',
    cover_image_url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=300&auto=format&fit=crop&q=60',
    pdf_url: 'https://example.com/flyer1.pdf',
    total_pages: 4,
    valid_from: '2026-07-01',
    valid_until: '2026-07-08',
    is_active: 1,
    view_count: 2315
  },
  {
    id: 2,
    store_id: 2,
    city_id: 1,
    title_en: 'Lulu Mega Deals Flyer',
    title_ar: 'عروض لولو الضخمة عروض التوفير',
    cover_image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&auto=format&fit=crop&q=60',
    pdf_url: 'https://example.com/flyer2.pdf',
    total_pages: 3,
    valid_from: '2026-07-02',
    valid_until: '2026-07-09',
    is_active: 1,
    view_count: 1422
  }
];

export const MOCK_FLYER_PAGES: FlyerPage[] = [
  { id: 1, flyer_id: 1, page_number: 1, image_url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=800&auto=format&fit=crop&q=60', thumb_url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&auto=format&fit=crop&q=60' },
  { id: 2, flyer_id: 1, page_number: 2, image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=60', thumb_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&auto=format&fit=crop&q=60' },
  { id: 3, flyer_id: 1, page_number: 3, image_url: 'https://images.unsplash.com/photo-1506617424076-74b5b445e621?w=800&auto=format&fit=crop&q=60', thumb_url: 'https://images.unsplash.com/photo-1506617424076-74b5b445e621?w=120&auto=format&fit=crop&q=60' },
  { id: 4, flyer_id: 1, page_number: 4, image_url: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=800&auto=format&fit=crop&q=60', thumb_url: 'https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=120&auto=format&fit=crop&q=60' },
  
  { id: 5, flyer_id: 2, page_number: 1, image_url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&auto=format&fit=crop&q=60', thumb_url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=120&auto=format&fit=crop&q=60' },
  { id: 6, flyer_id: 2, page_number: 2, image_url: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=800&auto=format&fit=crop&q=60', thumb_url: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=120&auto=format&fit=crop&q=60' },
  { id: 7, flyer_id: 2, page_number: 3, image_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=60', thumb_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=120&auto=format&fit=crop&q=60' }
];

export const MOCK_COUPONS: CouponCode[] = [
  { id: 1, offer_id: 1, store_id: 3, product_id: 1, code: 'JARIR15', max_uses: 100, used_count: 42, discount_type: 'PERCENTAGE', discount_value: 15, min_cart_value: 500, valid_from: '2026-07-01', valid_until: '2026-07-31', is_active: 1 },
  { id: 2, offer_id: null, store_id: 1, product_id: null, code: 'PANDA10', max_uses: 500, used_count: 185, discount_type: 'PERCENTAGE', discount_value: 10, min_cart_value: 100, valid_from: '2026-07-01', valid_until: '2026-07-15', is_active: 1 },
  { id: 3, offer_id: null, store_id: 5, product_id: null, code: 'IKEA50SAR', max_uses: 200, used_count: 56, discount_type: 'FIXED', discount_value: 50, min_cart_value: 300, valid_from: '2026-07-01', valid_until: '2026-08-31', is_active: 1 }
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 1, user_id: 1, type: 'offer', channel: 'in_app', title_en: 'New Flash Offer from Albaik in Riyadh!', title_ar: 'عرض فلاش جديد من البيك في الرياض!', ref_id: 4, ref_type: 'offer', deep_link: '/offers/4', is_read: 0, sent_at: '2026-07-04T12:00:00Z' },
  { id: 2, user_id: 1, type: 'flyer', channel: 'in_app', title_en: 'Panda published their Weekly Saving Flyer', title_ar: 'بنده قامت بنشر مجلة عروض التوفير الأسبوعية', ref_id: 1, ref_type: 'flyer', deep_link: '/flyers/1', is_read: 1, sent_at: '2026-07-03T09:00:00Z' },
  { id: 3, user_id: 1, type: 'system', channel: 'in_app', title_en: 'Welcome to DealSpot KSA!', title_ar: 'مرحباً بك في ديل سبوت السعودية!', is_read: 1, sent_at: '2026-07-01T08:00:00Z' }
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 1, entity_type: 'store', entity_id: 1, action: 'CREATE', performed_by: 1, ip_address: '192.168.1.1', payload: { name: 'Panda Hypermarket' }, created_at: '2026-07-01T08:30:00Z' },
  { id: 2, entity_type: 'offer', entity_id: 1, action: 'UPDATE', performed_by: 1, ip_address: '192.168.1.1', payload: { offer_price: 4999 }, created_at: '2026-07-04T10:15:00Z' }
];
