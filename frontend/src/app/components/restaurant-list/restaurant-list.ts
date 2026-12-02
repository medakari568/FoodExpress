import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RestaurantService } from '../../services/restaurant.service';
import { AuthService } from '../../services/auth.service';
import { Restaurant } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-restaurant-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './restaurant-list.html',
})
export class RestaurantList implements OnInit {

  restaurants: Restaurant[] = [];

  constructor(private restaurantService: RestaurantService, public auth: AuthService) {}

  ngOnInit(): void {
    this.chargerRestaurants();
  }

  chargerRestaurants(): void {
    this.restaurantService.getMesRestaurants().subscribe(data => this.restaurants = data);
  }

  // Ouvrir / fermer le restaurant
  basculerOuverture(r: Restaurant): void {
    this.restaurantService.updateRestaurant(r._id!, { isOpen: !r.isOpen }).subscribe(() => this.chargerRestaurants());
  }

  // Admin : valider ou suspendre un restaurant partenaire
  basculerStatut(r: Restaurant): void {
    const statut = r.statut === 'valide' ? 'suspendu' : 'valide';
    this.restaurantService.updateRestaurant(r._id!, { statut }).subscribe(() => this.chargerRestaurants());
  }

  supprimer(r: Restaurant): void {
    if (confirm(`Supprimer « ${r.nom} » ainsi que ses catégories et ses plats ?`)) {
      this.restaurantService.deleteRestaurant(r._id!).subscribe({
        next: () => this.chargerRestaurants(),
        error: (error) => alert(error?.error?.message || 'Erreur lors de la suppression')
      });
    }
  }
}
