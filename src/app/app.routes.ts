import { Routes } from '@angular/router';
import { ProductList } from './components/product-list/product-list';
import { ProductDetail } from './components/product-detail/product-detail';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Cart } from './components/cart/cart';
import { MyOrders } from './components/my-orders/my-orders';
import { OrderDetail } from './components/order-detail/order-detail';
import { AdminProducts } from './components/admin-products/admin-products';
import { AdminCategories } from './components/admin-categories/admin-categories';
import { AdminOrders } from './components/admin-orders/admin-orders';
import { PageNotFound } from './components/page-not-found/page-not-found';
import { authGuard, adminGuard } from './guards/auth.guard';

export const routes: Routes = [
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'cart', component: Cart },
    { path: 'my-orders', component: MyOrders, canActivate: [authGuard] },
    { path: 'orders/:id', component: OrderDetail, canActivate: [authGuard] },
    
    // Admin Routes
    { path: 'admin/products', component: AdminProducts, canActivate: [adminGuard] },
    { path: 'admin/categories', component: AdminCategories, canActivate: [adminGuard] },
    { path: 'admin/orders', component: AdminOrders, canActivate: [adminGuard] },

    { path: 'products/:id', component: ProductDetail },
    { path: 'search/:keyword', component: ProductList },
    { path: 'category/:id', component: ProductList },
    { path: 'category', component: ProductList },
    { path: 'products', component: ProductList },
    { path: '', redirectTo: '/products', pathMatch: 'full' },
    { path: '**', component: PageNotFound },
];
