import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Product } from '../../common/product';
import { ProductService } from '../../services/ProductService';
import { CartService } from '../../services/CartService';
import { AuthService } from '../../services/AuthService';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetail implements OnInit {
  product = signal<Product | undefined>(undefined);

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    public authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(() => {
      this.handleProductDetails();
    });
  }

  addToCart() {
    const currentProduct = this.product();
    if (currentProduct) {
      this.cartService.addToCart(currentProduct, 1);
    }
  }

  handleProductDetails() {
    const theProductId: number = +this.route.snapshot.paramMap.get('id')!;

    this.productService.getProduct(theProductId).subscribe({
      next: (data) => {
        console.log('Product detail received:', data);
        this.product.set(data);
      },
      error: (err) => {
        console.error('Error fetching product detail:', err);
      }
    });
  }
}
