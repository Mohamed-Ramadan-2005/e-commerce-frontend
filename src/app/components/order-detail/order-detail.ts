import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService, OrderResponse } from '../../services/OrderService';
import { AuthService } from '../../services/AuthService';

@Component({
  selector: 'app-order-detail',
  imports: [CommonModule, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css'
})
export class OrderDetail implements OnInit {
  order = signal<OrderResponse | null>(null);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string>('');

  constructor(
    private orderService: OrderService,
    public authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(() => {
      this.loadOrderDetail();
    });
  }

  loadOrderDetail(): void {
    const orderId = +this.route.snapshot.paramMap.get('id')!;
    this.isLoading.set(true);

    const request$ = this.authService.isAdmin()
      ? this.orderService.getAllOrders()
      : this.orderService.getMyOrders();

    request$.subscribe({
      next: (orders) => {
        const found = (orders || []).find(o => o.id === orderId);
        if (found) {
          this.order.set(found);
        } else {
          this.errorMessage.set(`Order #${orderId} not found.`);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading order detail:', err);
        this.errorMessage.set('Failed to load order details.');
        this.isLoading.set(false);
      }
    });
  }

  getStatusBadgeClass(status: string): string {
    if (!status) return 'bg-secondary';
    switch (status.toUpperCase()) {
      case 'DELIVERED': return 'bg-success';
      case 'SHIPPED': return 'bg-info text-dark';
      case 'PROCESSING': return 'bg-primary';
      case 'PENDING': return 'bg-warning text-dark';
      case 'CANCELLED': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }
}
