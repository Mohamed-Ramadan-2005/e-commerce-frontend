import { Injectable, signal, computed } from '@angular/core';
import { Product } from '../common/product';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

  cartItems = signal<CartItem[]>([]);

  totalQuantity = computed(() => {
    return this.cartItems().reduce((total, item) => total + item.quantity, 0);
  });

  totalPrice = computed(() => {
    return this.cartItems().reduce((total, item) => total + (item.product.price * item.quantity), 0);
  });

  constructor() {
    this.loadCartFromStorage();
  }

  addToCart(product: Product, quantity: number = 1): void {
    const currentItems = [...this.cartItems()];
    const existingIndex = currentItems.findIndex(item => item.product.id === product.id);

    if (existingIndex > -1) {
      currentItems[existingIndex].quantity += quantity;
    } else {
      currentItems.push({ product, quantity });
    }

    this.cartItems.set(currentItems);
    this.saveCartToStorage();
  }

  decrementQuantity(productId: number): void {
    const currentItems = [...this.cartItems()];
    const existingIndex = currentItems.findIndex(item => item.product.id === productId);

    if (existingIndex > -1) {
      if (currentItems[existingIndex].quantity > 1) {
        currentItems[existingIndex].quantity--;
      } else {
        currentItems.splice(existingIndex, 1);
      }
      this.cartItems.set(currentItems);
      this.saveCartToStorage();
    }
  }

  removeFromCart(productId: number): void {
    const updated = this.cartItems().filter(item => item.product.id !== productId);
    this.cartItems.set(updated);
    this.saveCartToStorage();
  }

  clearCart(): void {
    this.cartItems.set([]);
    localStorage.removeItem('nexa_cart');
  }

  private saveCartToStorage(): void {
    localStorage.setItem('nexa_cart', JSON.stringify(this.cartItems()));
  }

  private loadCartFromStorage(): void {
    const saved = localStorage.getItem('nexa_cart');
    if (saved) {
      try {
        this.cartItems.set(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading cart from storage:', e);
      }
    }
  }
}
