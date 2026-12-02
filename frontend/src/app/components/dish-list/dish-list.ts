import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DishService } from '../../services/dish.service';
import { RestaurantService } from '../../services/restaurant.service';
import { Dish, Restaurant } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dish-list',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dish-list.html',
})
export class DishList implements OnInit {

  restaurants: Restaurant[] = [];
  plats: Dish[] = [];
  restaurantChoisi = '';
  recherche = '';

  constructor(
    private dishService: DishService,
    private restaurantService: RestaurantService
  ) {}

  ngOnInit(): void {
    this.restaurantService.getMesRestaurants().subscribe(data => {
      this.restaurants = data;
      this.chargerPlats();
    });
  }

  // Plats des restaurants gérés, filtrés par restaurant et par nom
  chargerPlats(): void {
    const ids = this.restaurants.map(r => r._id);
    this.dishService.getDishs().subscribe(data => {
      this.plats = data.filter(p =>
        ids.includes(p.restaurant?._id) &&
        (this.restaurantChoisi === '' || p.restaurant?._id === this.restaurantChoisi) &&
        p.nom.toLowerCase().includes(this.recherche.toLowerCase())
      );
    });
  }

  // Modifier rapidement la disponibilité
  basculerDisponibilite(p: Dish): void {
    this.dishService.updateDish(p._id!, { disponible: !p.disponible }).subscribe(() => this.chargerPlats());
  }

  supprimer(p: Dish): void {
    if (confirm(`Supprimer le plat « ${p.nom} » ?`)) {
      this.dishService.deleteDish(p._id!).subscribe({
        next: () => this.chargerPlats(),
        error: (error) => alert(error?.error?.message || 'Erreur lors de la suppression')
      });
    }
  }
}
