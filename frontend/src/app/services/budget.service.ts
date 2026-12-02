import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

// Un plat dans une proposition de repas
export interface ArticleCombinaison {
  plat: string;
  nom: string;
  prix: number;
  image: string;
  role: 'principal' | 'boisson' | 'dessert' | 'entree';
  quantite: number;
}

// Un repas complet proposé par le serveur
export interface Combinaison {
  restaurant: { _id: string; nom: string; image: string; typeCuisine: string };
  personnes: number;
  articles: ArticleCombinaison[];
  sousTotal: number;
  fraisLivraison: number;
  total: number;
  reste: number;
}

export interface ReponseBudget {
  propositions: Combinaison[];
  budgetMinimum: number | null;
}

// Module « Mon budget » : le serveur calcule les repas qui rentrent dans le budget
@Injectable({
  providedIn: 'root'
})
export class BudgetService {

  private readonly apiUrl = 'http://localhost:3000/api/budget';

  constructor(private http: HttpClient) {}

  proposer(budget: number, personnes: number, typeCuisine: string): Observable<ReponseBudget> {
    const params: any = { budget, personnes };
    if (typeCuisine) params.typeCuisine = typeCuisine;
    return this.http.get<ReponseBudget>(this.apiUrl, { params });
  }
}
