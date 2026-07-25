import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService, OrderResponse } from '../../services/OrderService';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-orders',
  imports: [CommonModule, CurrencyPipe, DatePipe, FormsModule, RouterLink],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.css'
})
export class AdminOrders implements OnInit {
  orders = signal<OrderResponse[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  updatingOrderId = signal<number | null>(null);

  statusOptions = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadAllOrders();
  }

  loadAllOrders(): void {
    this.isLoading.set(true);
    this.orderService.getAllOrders().subscribe({
      next: (data: any) => {
        const list = Array.isArray(data) ? data : (data?.content || []);
        console.log('All orders received for admin:', list);
        this.orders.set(list);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching admin orders:', err);
        this.errorMessage.set('Failed to load system orders.');
        this.isLoading.set(false);
      }
    });
  }

  onStatusChange(orderId: number, newStatus: string): void {
    this.updatingOrderId.set(orderId);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.orderService.updateOrderStatus(orderId, newStatus).subscribe({
      next: () => {
        this.updatingOrderId.set(null);
        this.successMessage.set(`Order #${orderId} status updated to ${newStatus}.`);
        this.loadAllOrders();
      },
      error: (err) => {
        this.updatingOrderId.set(null);
        console.error('Error updating order status:', err);
        this.errorMessage.set(`Failed to update status for Order #${orderId}.`);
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
