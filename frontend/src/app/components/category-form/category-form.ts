import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CategoryService } from '../../services/category.service';
import { RestaurantService } from '../../services/restaurant.service';
import { Category, Restaurant } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-category-form',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './category-form.html',
})
export class CategoryForm implements OnInit {

  id: string | null = null;
  restaurants: Restaurant[] = [];
  categorie: Category = { nom: '', description: '', restaurant: '' };
  submitted = false;
  erreur = '';

  // Noms proposés par le cahier des charges
  readonly suggestions = ['Entrées', 'Plats principaux', 'Pizzas', 'Sandwichs', 'Desserts', 'Boissons'];

  constructor(
    private categoryService: CategoryService,
    private restaurantService: RestaurantService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    this.restaurantService.getMesRestaurants().subscribe(data => this.restaurants = data);

    if (this.id) {
      this.categoryService.getCategoryById(this.id).subscribe(data => this.categorie = data);
    }
  }

  enregistrer(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;

    const operation = this.id
      ? this.categoryService.updateCategory(this.id, this.categorie)
      : this.categoryService.addCategory(this.categorie);

    operation.subscribe({
      next: () => {
        alert(this.id ? 'Catégorie modifiée avec succès !' : 'Catégorie ajoutée avec succès !');
        this.router.navigate(['/gestion/categories']);
      },
      error: (error) => this.erreur = error?.error?.message || "Erreur lors de l'enregistrement."
    });
  }
}
