import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Enchere, Order } from '../models/models';

// Module 9 : enchères inversées anti-gaspillage
@Injectable({
  providedIn: 'root'
})
export class EnchereService {

  private readonly apiUrl = 'http://localhost:3000/api/encheres';

  constructor(private http: HttpClient) {}

  // Enchères actives (page publique)
  getEncheres(): Observable<Enchere[]> {
    return this.http.get<Enchere[]>(this.apiUrl);
  }

  // Enchères du restaurateur (toutes pour l'admin)
  getMesEncheres(): Observable<Enchere[]> {
    return this.http.get<Enchere[]>(`${this.apiUrl}/gestion`);
  }

  getEnchereById(id: string): Observable<Enchere> {
    return this.http.get<Enchere>(`${this.apiUrl}/${id}`);
  }

  addEnchere(enchere: Enchere): Observable<Enchere> {
    return this.http.post<Enchere>(this.apiUrl, enchere);
  }

  updateEnchere(id: string, data: any): Observable<Enchere> {
    return this.http.put<Enchere>(`${this.apiUrl}/${id}`, data);
  }

  deleteEnchere(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  // Le prix payé est celui calculé par le serveur au moment de l'achat
  acheter(id: string, adresseLivraison: string): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/${id}/acheter`, { adresseLivraison });
  }
}
