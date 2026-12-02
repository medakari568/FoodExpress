import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RestaurantService } from '../../services/restaurant.service';
import { Impact, StatsService } from '../../services/stats.service';
import { Restaurant, TYPES_CUISINE } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {

  restaurants: Restaurant[] = [];
  restaurantsFiltres: Restaurant[] = [];

  readonly typesCuisine = TYPES_CUISINE;

  recherche = '';
  typeCuisine = '';
  ouvertsSeulement = false;
  loading = true;
  impact?: Impact;

  constructor(private service: RestaurantService, private statsService: StatsService) {}

  ngOnInit(): void {
    this.chargerRestaurants();
    // Compteur anti-gaspi de toute la communauté
    this.statsService.getImpact().subscribe(data => this.impact = data);
  }

  // Charger tous les restaurants validés
  chargerRestaurants(): void {
    this.service.getRestaurants().subscribe({
      next: (data) => {
        this.restaurants = data;
        this.filtrerRestaurants();
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur de chargement', error);
        this.loading = false;
      }
    });
  }

  // Recherche par nom, filtre par cuisine et par état, tri alphabétique
  filtrerRestaurants(): void {
    this.restaurantsFiltres = this.restaurants
      .filter(r => r.nom.toLowerCase().includes(this.recherche.toLowerCase()))
      .filter(r => this.typeCuisine === '' || r.typeCuisine === this.typeCuisine)
      .filter(r => !this.ouvertsSeulement || r.isOpen)
      .sort((a, b) => a.nom.localeCompare(b.nom));
  }

  choisirCuisine(type: string): void {
    this.typeCuisine = type;
    this.filtrerRestaurants();
  }
}
