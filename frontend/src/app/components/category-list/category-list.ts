import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../services/category.service';
import { RestaurantService } from '../../services/restaurant.service';
import { Category, Restaurant } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-category-list',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './category-list.html',
})
export class CategoryList implements OnInit {

  restaurants: Restaurant[] = [];
  categories: Category[] = [];
  restaurantChoisi = '';

  constructor(
    private categoryService: CategoryService,
    private restaurantService: RestaurantService
  ) {}

  ngOnInit(): void {
    // On charge d'abord les restaurants gérés, puis leurs catégories
    this.restaurantService.getMesRestaurants().subscribe(data => {
      this.restaurants = data;
      this.chargerCategories();
    });
  }

  chargerCategories(): void {
    const ids = this.restaurants.map(r => r._id);
    this.categoryService.getCategorys().subscribe(data => {
      this.categories = data.filter(c =>
        ids.includes(c.restaurant?._id) &&
        (this.restaurantChoisi === '' || c.restaurant?._id === this.restaurantChoisi)
      );
    });
  }

  supprimer(c: Category): void {
    if (confirm(`Supprimer la catégorie « ${c.nom} » ?`)) {
      this.categoryService.deleteCategory(c._id!).subscribe({
        next: () => this.chargerCategories(),
        error: (error) => alert(error?.error?.message || 'Erreur lors de la suppression')
      });
    }
  }
}
