import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Order } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class OrderService {

  private readonly apiUrl = 'http://localhost:3000/api/orders';

  constructor(private http: HttpClient) {}

  // Passer une commande à partir du panier (le total est calculé par le serveur)
  addOrder(data: { adresseLivraison: string; remarque: string; modePaiement: string }): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, data);
  }

  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/my-orders`);
  }

  getRestaurantOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/restaurant`);
  }

  getOrderById(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`);
  }

  updateStatus(id: string, statut: string): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${id}/status`, { statut });
  }

  deleteOrder(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
