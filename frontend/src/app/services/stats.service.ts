import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StatsService {

  private readonly apiUrl = 'http://localhost:3000/api/stats';

  constructor(private http: HttpClient) {}

  getStatsRestaurateur(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/restaurateur`);
  }

  getStatsAdmin(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin`);
  }

  // Compteur anti-gaspi de toute la plateforme (public)
  getImpact(): Observable<Impact> {
    return this.http.get<Impact>(`${this.apiUrl}/impact`);
  }

  // Impact personnel du client connecté
  getMonImpact(): Observable<Impact> {
    return this.http.get<Impact>(`${this.apiUrl}/mon-impact`);
  }
}

export interface Impact {
  repasSauves: number;
  kgSauves: number;
  economies: number;
}
