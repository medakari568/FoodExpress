import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { User } from '../models/models';

interface AuthResponse {
  token: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = 'http://localhost:3000/api/auth';

  constructor(private http: HttpClient, private router: Router) {}

  register(data: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data)
      .pipe(tap(res => this.enregistrerSession(res)));
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(tap(res => this.enregistrerSession(res)));
  }

  getProfil(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/me`);
  }

  updateProfil(data: any): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/me`, data)
      .pipe(tap(user => localStorage.setItem('user', JSON.stringify(user))));
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/']);
  }

  // Le token et l'utilisateur sont gardés dans le localStorage
  private enregistrerSession(res: AuthResponse): void {
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
  }

  get token(): string | null {
    return localStorage.getItem('token');
  }

  get user(): User | null {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  }

  get role(): string {
    return this.user?.role ?? '';
  }

  isLoggedIn(): boolean {
    return !!this.token;
  }

  // Page d'arrivée selon le rôle (après la connexion)
  pageAccueil(): string {
    if (this.role === 'admin') return '/admin';
    if (this.role === 'restaurateur') return '/restaurateur';
    return '/';
  }
}
