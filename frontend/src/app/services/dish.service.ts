import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Dish } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class DishService {

  private readonly apiUrl = 'http://localhost:3000/api/dishes';

  constructor(private http: HttpClient) {}

  getDishs(params: any = {}): Observable<Dish[]> {
    return this.http.get<Dish[]>(this.apiUrl, { params });
  }

  getDishById(id: string): Observable<Dish> {
    return this.http.get<Dish>(`${this.apiUrl}/${id}`);
  }

  addDish(data: Dish): Observable<Dish> {
    return this.http.post<Dish>(this.apiUrl, data);
  }

  updateDish(id: string, data: Partial<Dish>): Observable<Dish> {
    return this.http.put<Dish>(`${this.apiUrl}/${id}`, data);
  }

  deleteDish(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
