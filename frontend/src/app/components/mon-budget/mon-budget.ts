import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { concat, last } from 'rxjs';
import { BudgetService, Combinaison } from '../../services/budget.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { TYPES_CUISINE } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-mon-budget',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './mon-budget.html',
  styleUrl: './mon-budget.css',
})
export class MonBudget {

  budget = 20;
  personnes = 1;
  typeCuisine = '';
  readonly typesCuisine = TYPES_CUISINE;
  readonly budgetsRapides = [10, 15, 20, 30, 50];

  propositions: Combinaison[] = [];
  budgetMinimum: number | null = null;
  recherche = false;   // une recherche a déjà été faite
  loading = false;
  erreur = '';
  ajoutEnCours = -1;

  // Icône affichée devant chaque plat selon son rôle dans le repas
  readonly icones: { [role: string]: string } = { entree: '🥗', principal: '🍽', boisson: '🥤', dessert: '🍰' };

  constructor(
    private budgetService: BudgetService,
    private cartService: CartService,
    public auth: AuthService,
    private router: Router
  ) {}

  choisirBudget(montant: number): void {
    this.budget = montant;
    this.chercher();
  }

  chercher(): void {
    this.erreur = '';
    if (!this.budget || this.budget <= 0 || !this.personnes || this.personnes < 1) {
      this.erreur = 'Indiquez un budget et un nombre de personnes valides.';
      return;
    }

    this.loading = true;
    this.budgetService.proposer(this.budget, this.personnes, this.typeCuisine).subscribe({
      next: (data) => {
        this.propositions = data.propositions;
        this.budgetMinimum = data.budgetMinimum;
        this.recherche = true;
        this.loading = false;
      },
      error: (error) => {
        this.erreur = error?.error?.message || 'Erreur lors de la recherche.';
        this.loading = false;
      }
    });
  }

  // Part du budget utilisée (pour la barre de progression)
  pourcentage(c: Combinaison): number {
    return Math.min(100, Math.round((c.total / this.budget) * 100));
  }

  // Remplace le panier par tous les plats de la proposition
  ajouterAuPanier(c: Combinaison, index: number): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    if (!confirm(`Remplacer votre panier par ce repas de ${c.restaurant.nom} (${c.total} DT) ?`)) return;

    this.ajoutEnCours = index;
    const ajouts = c.articles.map(a => this.cartService.addItem(a.plat, a.quantite));

    // On vide d'abord le panier, puis on ajoute les plats un par un
    concat(this.cartService.clearCart(), ...ajouts).pipe(last()).subscribe({
      next: () => this.router.navigate(['/panier']),
      error: (error) => {
        this.ajoutEnCours = -1;
        alert(error?.error?.message || "Erreur lors de l'ajout au panier");
      }
    });
  }
}
