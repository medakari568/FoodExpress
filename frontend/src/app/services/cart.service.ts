import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Cart } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private readonly apiUrl = 'http://localhost:3000/api/cart';

  constructor(private http: HttpClient) {}

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl);
  }

  addItem(plat: string, quantite = 1): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/items`, { plat, quantite });
  }

  updateItem(plat: string, quantite: number): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/items/${plat}`, { quantite });
  }

  removeItem(plat: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/items/${plat}`);
  }

  clearCart(): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(this.apiUrl);
  }
}
