import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

export interface OrderRequestDto {
  items: OrderItemRequest[];
}

export interface OrderStatusUpdateRequestDto {
  status: string;
}

export interface OrderItemResponse {
  id?: number;
  productId: number;
  productName?: string;
  name?: string;
  priceAtPurchase?: number;
  price?: number;
  unitPrice?: number;
  quantity: number;
}

export interface OrderResponse {
  id: number;
  orderDate?: string;
  createdDate?: string;
  orderItems?: OrderItemResponse[];
  items?: OrderItemResponse[];
  status: string;
  totalAmount: number;
  userId?: number;
  username?: string;
  userUsername?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private baseUrl = '/orders';

  constructor(private http: HttpClient) {}

  placeOrder(orderRequest: OrderRequestDto): Observable<any> {
    return this.http.post<any>(this.baseUrl, orderRequest);
  }

  getMyOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.baseUrl}/my-orders`);
  }

  getAllOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(this.baseUrl);
  }

  updateOrderStatus(orderId: number, status: string): Observable<any> {
    const body: OrderStatusUpdateRequestDto = { status };
    return this.http.patch<any>(`${this.baseUrl}/${orderId}/status`, body);
  }
}
