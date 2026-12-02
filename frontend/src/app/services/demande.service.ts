import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Demande, Offre, Order } from '../models/models';

// Module 8 : appel d'offres inversé (demandes des clients + offres des restaurants)
@Injectable({
  providedIn: 'root'
})
export class DemandeService {

  private readonly apiUrl = 'http://localhost:3000/api/demandes';
  private readonly offresUrl = 'http://localhost:3000/api/offres';

  constructor(private http: HttpClient) {}

  // ----- Demandes -----

  getDemandes(): Observable<Demande[]> {
    return this.http.get<Demande[]>(this.apiUrl);
  }

  getDemandeById(id: string): Observable<Demande> {
    return this.http.get<Demande>(`${this.apiUrl}/${id}`);
  }

  addDemande(demande: Demande): Observable<Demande> {
    return this.http.post<Demande>(this.apiUrl, demande);
  }

  updateDemande(id: string, demande: Partial<Demande>): Observable<Demande> {
    return this.http.put<Demande>(`${this.apiUrl}/${id}`, demande);
  }

  deleteDemande(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  // ----- Offres -----

  getOffres(demandeId?: string): Observable<Offre[]> {
    const params: any = demandeId ? { demande: demandeId } : {};
    return this.http.get<Offre[]>(this.offresUrl, { params });
  }

  addOffre(offre: Offre): Observable<Offre> {
    return this.http.post<Offre>(this.offresUrl, offre);
  }

  updateOffre(id: string, offre: Partial<Offre>): Observable<Offre> {
    return this.http.put<Offre>(`${this.offresUrl}/${id}`, offre);
  }

  deleteOffre(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.offresUrl}/${id}`);
  }

  // Le client accepte une offre : elle devient une commande
  accepterOffre(id: string): Observable<Order> {
    return this.http.post<Order>(`${this.offresUrl}/${id}/accepter`, {});
  }
}
