import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { Cart, CartItem } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-panier',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './panier.html',
})
export class Panier implements OnInit {

  panier?: Cart;
  erreur = '';
  submitted = false;
  submitting = false;

  // Informations de la commande
  commande = { adresseLivraison: '', remarque: '', modePaiement: 'livraison' };

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.chargerPanier();
  }

  chargerPanier(): void {
    this.cartService.getCart().subscribe({
      next: (data) => this.panier = data,
      error: (error) => this.erreur = error?.error?.message || 'Erreur de chargement du panier.'
    });
  }

  // Augmenter ou diminuer la quantité
  changerQuantite(item: CartItem, delta: number): void {
    const quantite = item.quantite + delta;
    if (quantite < 1) {
      this.supprimer(item);
      return;
    }
    this.cartService.updateItem(item.plat._id!, quantite).subscribe(() => this.chargerPanier());
  }

  supprimer(item: CartItem): void {
    this.cartService.removeItem(item.plat._id!).subscribe(() => this.chargerPanier());
  }

  vider(): void {
    if (confirm('Voulez-vous vraiment vider le panier ?')) {
      this.cartService.clearCart().subscribe(() => this.chargerPanier());
    }
  }

  // Confirmer la commande (le total est recalculé par le serveur)
  commander(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;

    this.submitting = true;
    this.orderService.addOrder(this.commande).subscribe({
      next: () => {
        this.submitting = false;
        alert('Commande confirmée ! Vous pouvez suivre son état dans « Mes commandes ».');
        this.router.navigate(['/mes-commandes']);
      },
      error: (error) => {
        this.submitting = false;
        this.erreur = error?.error?.message || 'Erreur lors de la commande.';
      }
    });
  }
}
