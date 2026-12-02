import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DemandeService } from '../../services/demande.service';
import { RestaurantService } from '../../services/restaurant.service';
import { AuthService } from '../../services/auth.service';
import { Demande, Offre, Restaurant } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-demande-detail',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './demande-detail.html',
})
export class DemandeDetail implements OnInit {

  id = '';
  demande?: Demande;
  offres: Offre[] = [];

  // Restaurateur : ses restaurants et le formulaire d'offre
  mesRestaurants: Restaurant[] = [];
  offre: Offre = { demande: '', restaurant: '', prix: 0, delai: '', message: '' };
  offreId: string | null = null;   // offre existante en cours de modification
  submitted = false;
  erreur = '';

  constructor(
    private demandeService: DemandeService,
    private restaurantService: RestaurantService,
    public auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.offre.demande = this.id;

    this.demandeService.getDemandeById(this.id).subscribe({
      next: (data) => this.demande = data,
      error: () => this.erreur = 'Demande introuvable.'
    });

    if (this.auth.role === 'restaurateur' || this.auth.role === 'admin') {
      this.restaurantService.getMesRestaurants().subscribe(data => {
        this.mesRestaurants = data;
        if (data.length === 1) this.offre.restaurant = data[0]._id;
      });
    }
    this.chargerOffres();
  }

  // Client : toutes les offres reçues. Restaurateur : ses propres offres sur cette demande.
  chargerOffres(): void {
    this.demandeService.getOffres(this.id).subscribe(data => this.offres = data);
  }

  get meilleurPrix(): number {
    return Math.min(...this.offres.map(o => o.prix));
  }

  // ----- Client -----

  accepter(o: Offre): void {
    if (!confirm(`Accepter l'offre de ${o.restaurant.nom} pour ${o.prix} DT ? Elle deviendra une commande.`)) return;

    this.demandeService.accepterOffre(o._id!).subscribe({
      next: () => {
        alert('Offre acceptée ! Votre commande a été créée, suivez-la dans « Mes commandes ».');
        this.router.navigate(['/mes-commandes']);
      },
      error: (error) => alert(error?.error?.message || "Erreur lors de l'acceptation")
    });
  }

  // ----- Restaurateur -----

  modifierOffre(o: Offre): void {
    this.offreId = o._id!;
    this.offre = { demande: this.id, restaurant: o.restaurant._id, prix: o.prix, delai: o.delai, message: o.message };
  }

  envoyerOffre(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;

    const operation = this.offreId
      ? this.demandeService.updateOffre(this.offreId, this.offre)
      : this.demandeService.addOffre(this.offre);

    operation.subscribe({
      next: () => {
        alert(this.offreId ? 'Offre modifiée !' : 'Offre envoyée au client !');
        this.offreId = null;
        this.submitted = false;
        this.offre = { demande: this.id, restaurant: this.offre.restaurant, prix: 0, delai: '', message: '' };
        this.chargerOffres();
      },
      error: (error) => this.erreur = error?.error?.message || "Erreur lors de l'envoi de l'offre."
    });
  }

  retirerOffre(o: Offre): void {
    if (confirm('Retirer cette offre ?')) {
      this.demandeService.deleteOffre(o._id!).subscribe({
        next: () => this.chargerOffres(),
        error: (error) => alert(error?.error?.message || 'Erreur')
      });
    }
  }
}
