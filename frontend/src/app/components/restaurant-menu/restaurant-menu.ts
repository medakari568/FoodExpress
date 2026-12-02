import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RestaurantService } from '../../services/restaurant.service';
import { CategoryService } from '../../services/category.service';
import { DishService } from '../../services/dish.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Category, Dish, Restaurant } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-restaurant-menu',
  imports: [CommonModule, RouterLink],
  templateUrl: './restaurant-menu.html',
})
export class RestaurantMenu implements OnInit {

  restaurant?: Restaurant;
  categories: Category[] = [];
  plats: Dish[] = [];
  categorieChoisie = '';
  message = '';
  erreur = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private restaurantService: RestaurantService,
    private categoryService: CategoryService,
    private dishService: DishService,
    private cartService: CartService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;

    this.restaurantService.getRestaurantById(id).subscribe({
      next: (data) => this.restaurant = data,
      error: () => this.erreur = 'Restaurant introuvable.'
    });
    this.categoryService.getCategorys({ restaurant: id }).subscribe(data => this.categories = data);
    this.dishService.getDishs({ restaurant: id }).subscribe(data => this.plats = data);
  }

  // Plats de la catégorie sélectionnée
  get platsAffiches(): Dish[] {
    return this.plats.filter(p => this.categorieChoisie === '' || p.categorie?._id === this.categorieChoisie);
  }

  ajouterAuPanier(plat: Dish): void {
    this.message = '';
    this.erreur = '';

    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.addItem(plat._id!, 1).subscribe({
      next: () => this.message = `« ${plat.nom} » a été ajouté au panier.`,
      error: (error) => this.erreur = error?.error?.message || "Erreur lors de l'ajout au panier."
    });
  }
}
