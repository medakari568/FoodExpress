import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DishService } from '../../services/dish.service';
import { CategoryService } from '../../services/category.service';
import { RestaurantService } from '../../services/restaurant.service';
import { Category, Dish, Restaurant } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dish-form',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dish-form.html',
})
export class DishForm implements OnInit {

  id: string | null = null;
  restaurants: Restaurant[] = [];
  categories: Category[] = [];
  submitted = false;
  erreur = '';

  plat: Dish = { nom: '', description: '', prix: 0, image: '', disponible: true, categorie: '', restaurant: '' };

  constructor(
    private dishService: DishService,
    private categoryService: CategoryService,
    private restaurantService: RestaurantService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    this.restaurantService.getMesRestaurants().subscribe(data => this.restaurants = data);

    if (this.id) {
      this.dishService.getDishById(this.id).subscribe(data => {
        this.plat = data;
        this.chargerCategories(false);
      });
    }
  }

  // Les catégories proposées dépendent du restaurant choisi
  chargerCategories(reinitialiser = true): void {
    if (reinitialiser) this.plat.categorie = '';
    if (!this.plat.restaurant) {
      this.categories = [];
      return;
    }
    this.categoryService.getCategorys({ restaurant: this.plat.restaurant }).subscribe(data => this.categories = data);
  }

  enregistrer(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;

    const data = { ...this.plat };
    if (!data.image) delete (data as any).image; // image par défaut côté serveur

    const operation = this.id
      ? this.dishService.updateDish(this.id, data)
      : this.dishService.addDish(data);

    operation.subscribe({
      next: () => {
        alert(this.id ? 'Plat modifié avec succès !' : 'Plat ajouté avec succès !');
        this.router.navigate(['/gestion/plats']);
      },
      error: (error) => this.erreur = error?.error?.message || "Erreur lors de l'enregistrement."
    });
  }
}
