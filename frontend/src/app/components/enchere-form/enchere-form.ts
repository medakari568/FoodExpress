import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EnchereService } from '../../services/enchere.service';
import { RestaurantService } from '../../services/restaurant.service';
import { DishService } from '../../services/dish.service';
import { Dish, Enchere } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-enchere-form',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './enchere-form.html',
})
export class EnchereForm implements OnInit {

  id: string | null = null;
  plats: Dish[] = [];
  submitted = false;
  erreur = '';

  enchere: Enchere = { plat: '', prixDepart: 0, prixPlancher: 0, baisse: 1, intervalleMinutes: 2, quantite: 3 };

  constructor(
    private enchereService: EnchereService,
    private restaurantService: RestaurantService,
    private dishService: DishService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');

    // Plats des restaurants gérés par l'utilisateur
    this.restaurantService.getMesRestaurants().subscribe(restos => {
      const ids = restos.map(r => r._id);
      this.dishService.getDishs().subscribe(plats => this.plats = plats.filter(p => ids.includes(p.restaurant?._id)));
    });

    if (this.id) {
      this.enchereService.getEnchereById(this.id).subscribe(data => this.enchere = { ...data, plat: data.plat?._id });
    }
  }

  // Proposition automatique : départ = prix du menu, plancher = moitié
  choisirPlat(): void {
    const plat = this.plats.find(p => p._id === this.enchere.plat);
    if (plat && !this.id) {
      this.enchere.prixDepart = plat.prix;
      this.enchere.prixPlancher = Math.round(plat.prix / 2);
    }
  }

  // Durée avant d'atteindre le prix plancher, affichée au restaurateur
  get dureeMinutes(): number {
    const e = this.enchere;
    if (!e.baisse || e.prixPlancher >= e.prixDepart) return 0;
    return Math.ceil((e.prixDepart - e.prixPlancher) / e.baisse) * e.intervalleMinutes;
  }

  enregistrer(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;
    if (this.enchere.prixPlancher >= this.enchere.prixDepart) {
      this.erreur = 'Le prix plancher doit être inférieur au prix de départ.';
      return;
    }

    const operation = this.id
      ? this.enchereService.updateEnchere(this.id, this.enchere)
      : this.enchereService.addEnchere(this.enchere);

    operation.subscribe({
      next: () => {
        alert(this.id ? 'Enchère modifiée !' : "L'enchère démarre maintenant : le prix va commencer à baisser.");
        this.router.navigate(['/gestion/encheres']);
      },
      error: (error) => this.erreur = error?.error?.message || "Erreur lors de l'enregistrement."
    });
  }
}
