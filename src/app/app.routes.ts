import { Routes } from '@angular/router';

// Layout imports
import { PublicLayoutComponent } from './layouts/public-layout/public-layout.component';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';

// Core guard imports
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

// Public feature imports
import { HomeComponent } from './features/home/home.component';
import { LoginComponent } from './features/auth/login/login.component';
import { OfferListComponent } from './features/offers/offer-list/offer-list.component';
import { OfferDetailComponent } from './features/offers/offer-detail/offer-detail.component';
import { ProductDetailComponent } from './features/products/product-detail/product-detail.component';
import { StoreListComponent } from './features/stores/store-list/store-list.component';
import { StoreDetailComponent } from './features/stores/store-detail/store-detail.component';
import { StoreBranchesComponent } from './features/stores/store-branches/store-branches.component';
import { FlyerListComponent } from './features/flyers/flyer-list/flyer-list.component';
import { FlyerViewerComponent } from './features/flyers/flyer-viewer/flyer-viewer.component';
import { SavedOffersComponent } from './features/profile/saved-offers/saved-offers.component';
import { FollowedStoresComponent } from './features/profile/followed-stores/followed-stores.component';
import { NotificationsComponent } from './features/notifications/notifications.component';
import { ProfileComponent } from './features/profile/profile.component';

// Admin feature imports
import { DashboardComponent } from './features/admin/dashboard/dashboard.component';
import { CitiesCrudComponent } from './features/admin/cities-crud/cities-crud.component';
import { CategoriesCrudComponent } from './features/admin/categories-crud/categories-crud.component';
import { StoresCrudComponent } from './features/admin/stores-crud/stores-crud.component';
import { BranchesCrudComponent } from './features/admin/branches-crud/branches-crud.component';
import { ProductsCrudComponent } from './features/admin/products-crud/products-crud.component';
import { ProductSpecsCrudComponent } from './features/admin/product-specs-crud/product-specs-crud.component';
import { ProductImagesCrudComponent } from './features/admin/product-images-crud/product-images-crud.component';
import { OffersCrudComponent } from './features/admin/offers-crud/offers-crud.component';
import { OfferImagesCrudComponent } from './features/admin/offer-images-crud/offer-images-crud.component';
import { FlyersCrudComponent } from './features/admin/flyers-crud/flyers-crud.component';
import { FlyerPagesCrudComponent } from './features/admin/flyer-pages-crud/flyer-pages-crud.component';
import { CouponsCrudComponent } from './features/admin/coupons-crud/coupons-crud.component';
import { UsersCrudComponent } from './features/admin/users-crud/users-crud.component';
import { NotificationsCrudComponent } from './features/admin/notifications-crud/notifications-crud.component';
import { AuditLogsComponent } from './features/admin/audit-logs/audit-logs.component';

export const routes: Routes = [
  // Public/Customer Routes inside PublicLayout
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      { path: '', component: HomeComponent },
      { path: 'login', component: LoginComponent },
      { path: 'register', component: LoginComponent },
      { path: 'offers', component: OfferListComponent },
      { path: 'offers/:id', component: OfferDetailComponent },
      { path: 'products/:id', component: ProductDetailComponent },
      { path: 'stores', component: StoreListComponent },
      { path: 'stores/:id', component: StoreDetailComponent },
      { path: 'stores/:id/branches', component: StoreBranchesComponent },
      { path: 'flyers', component: FlyerListComponent },
      { path: 'flyers/:id', component: FlyerViewerComponent },
      { path: 'categories/:id', component: OfferListComponent },

      // Protected Customer Routes
      {
        path: 'saved-offers',
        component: SavedOffersComponent,
        canActivate: [authGuard],
      },
      {
        path: 'followed-stores',
        component: FollowedStoresComponent,
        canActivate: [authGuard],
      },
      {
        path: 'notifications',
        component: NotificationsComponent,
        canActivate: [authGuard],
      },
      {
        path: 'profile',
        component: ProfileComponent,
        canActivate: [authGuard],
      },
    ],
  },

  // Admin Routes inside AdminLayout
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', component: DashboardComponent },
      { path: 'cities', component: CitiesCrudComponent },
      { path: 'categories', component: CategoriesCrudComponent },
      { path: 'stores', component: StoresCrudComponent },
      { path: 'stores/:id/branches', component: BranchesCrudComponent },
      { path: 'products', component: ProductsCrudComponent },
      { path: 'products/:id/details', component: ProductSpecsCrudComponent },
      { path: 'products/:id/images', component: ProductImagesCrudComponent },
      { path: 'offers', component: OffersCrudComponent },
      { path: 'offers/:id/images', component: OfferImagesCrudComponent },
      { path: 'flyers', component: FlyersCrudComponent },
      { path: 'flyers/:id/pages', component: FlyerPagesCrudComponent },
      { path: 'coupons', component: CouponsCrudComponent },
      { path: 'users', component: UsersCrudComponent },
      { path: 'notifications', component: NotificationsCrudComponent },
      { path: 'audit-logs', component: AuditLogsComponent },
    ],
  },

  // Fallback to Home
  { path: '**', redirectTo: '' },
];
