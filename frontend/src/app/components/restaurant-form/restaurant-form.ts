import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RestaurantService } from '../../services/restaurant.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { Restaurant, TYPES_CUISINE, User } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-restaurant-form',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './restaurant-form.html',
})
export class RestaurantForm implements OnInit {

  id: string | null = null;
  readonly typesCuisine = TYPES_CUISINE;
  restaurateurs: User[] = [];
  submitted = false;
  erreur = '';

  restaurant: Restaurant = {
    nom: '', description: '', adresse: '', typeCuisine: '', image: '',
    fraisLivraison: 5, horaires: '10:00 - 23:00', isOpen: true, statut: 'valide', owner: ''
  };

  constructor(
    private restaurantService: RestaurantService,
    private userService: UserService,
    public auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');

    // L'admin choisit le restaurateur propriétaire
    if (this.auth.role === 'admin') {
      this.userService.getUsers().subscribe(users => this.restaurateurs = users.filter(u => u.role === 'restaurateur'));
    }

    // On passe par la liste de gestion : elle contient aussi les restaurants suspendus
    if (this.id) {
      this.restaurantService.getMesRestaurants().subscribe(liste => {
        const data = liste.find(r => r._id === this.id);
        if (data) {
          this.restaurant = { ...data, owner: data.owner?._id ?? data.owner };
        } else {
          this.erreur = 'Restaurant introuvable.';
        }
      });
    }
  }

  enregistrer(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;

    const data = { ...this.restaurant };
    if (!data.image) delete (data as any).image; // image par défaut côté serveur

    const operation = this.id
      ? this.restaurantService.updateRestaurant(this.id, data)
      : this.restaurantService.addRestaurant(data);

    operation.subscribe({
      next: () => {
        alert(this.id ? 'Restaurant modifié avec succès !' : 'Restaurant ajouté avec succès !');
        this.router.navigate(['/gestion/restaurants']);
      },
      error: (error) => this.erreur = error?.error?.message || "Erreur lors de l'enregistrement."
    });
  }
}
