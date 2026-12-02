import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Restaurant } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class RestaurantService {

  private readonly apiUrl = 'http://localhost:3000/api/restaurants';

  constructor(private http: HttpClient) {}

  getRestaurants(params: any = {}): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(this.apiUrl, { params });
  }

  getRestaurantById(id: string): Observable<Restaurant> {
    return this.http.get<Restaurant>(`${this.apiUrl}/${id}`);
  }

  addRestaurant(data: Restaurant): Observable<Restaurant> {
    return this.http.post<Restaurant>(this.apiUrl, data);
  }

  updateRestaurant(id: string, data: Partial<Restaurant>): Observable<Restaurant> {
    return this.http.put<Restaurant>(`${this.apiUrl}/${id}`, data);
  }

  deleteRestaurant(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  // Restaurants gérés : les siens pour le restaurateur, tous pour l'admin
  getMesRestaurants(): Observable<Restaurant[]> {
    return this.http.get<Restaurant[]>(`${this.apiUrl}/gestion`);
  }
}
