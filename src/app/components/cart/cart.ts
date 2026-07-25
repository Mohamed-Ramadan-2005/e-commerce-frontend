import { Component, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService, CartItem } from '../../services/CartService';
import { OrderService, OrderItemRequest } from '../../services/OrderService';
import { AuthService } from '../../services/AuthService';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart {
  isSubmitting = signal<boolean>(false);
  orderSuccess = signal<boolean>(false);
  errorMessage = signal<string>('');

  constructor(
    public cartService: CartService,
    public authService: AuthService,
    private orderService: OrderService,
    private router: Router
  ) {}

  incrementQuantity(item: CartItem): void {
    this.cartService.addToCart(item.product, 1);
  }

  decrementQuantity(item: CartItem): void {
    this.cartService.decrementQuantity(item.product.id);
  }

  removeItem(productId: number): void {
    this.cartService.removeFromCart(productId);
  }

  checkout(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    const items: OrderItemRequest[] = this.cartService.cartItems().map(item => ({
      productId: item.product.id,
      quantity: item.quantity
    }));

    if (items.length === 0) return;

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.orderService.placeOrder({ items }).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.orderSuccess.set(true);
        this.cartService.clearCart();
        setTimeout(() => {
          this.router.navigate(['/my-orders']);
        }, 2000);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        console.error('Order placement failed:', err);
        this.errorMessage.set('Failed to place order. Please try again.');
      }
    });
  }
}
