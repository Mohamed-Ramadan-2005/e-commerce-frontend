import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService, OrderResponse } from '../../services/OrderService';

@Component({
  selector: 'app-my-orders',
  imports: [CommonModule, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css'
})
export class MyOrders implements OnInit {
  orders = signal<OrderResponse[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string>('');

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.fetchOrders();
  }

  fetchOrders(): void {
    this.isLoading.set(true);
    this.orderService.getMyOrders().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : (data?.content || []);
        console.log('User orders received:', list);
        this.orders.set(list);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching personal orders:', err);
        this.errorMessage.set('Failed to load your order history.');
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
