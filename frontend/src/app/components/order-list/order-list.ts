import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Order, SOURCES, STATUTS, TRANSITIONS } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-order-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './order-list.html',
})
export class OrderList implements OnInit, OnDestroy {

  commandes: Order[] = [];
  readonly statuts = STATUTS;
  readonly transitions = TRANSITIONS;
  readonly sources = SOURCES;
  filtreStatut = '';
  commandeOuverte = '';

  private suivi?: ReturnType<typeof setInterval>;

  constructor(private orderService: OrderService, public auth: AuthService) {}

  ngOnInit(): void {
    this.chargerCommandes();
    // Les nouvelles commandes apparaissent toutes seules (toutes les 5 secondes)
    this.suivi = setInterval(() => this.chargerCommandes(), 5000);
  }

  ngOnDestroy(): void {
    clearInterval(this.suivi);
  }

  chargerCommandes(): void {
    this.orderService.getRestaurantOrders().subscribe(data => this.commandes = data);
  }

  get commandesFiltrees(): Order[] {
    return this.commandes.filter(c => this.filtreStatut === '' || c.statut === this.filtreStatut);
  }

  // Accepter, refuser ou faire avancer la commande
  changerStatut(commande: Order, statut: string): void {
    this.orderService.updateStatus(commande._id!, statut).subscribe({
      next: () => this.chargerCommandes(),
      error: (error) => alert(error?.error?.message || 'Erreur lors du changement de statut')
    });
  }

  supprimer(commande: Order): void {
    if (confirm('Supprimer définitivement cette commande ?')) {
      this.orderService.deleteOrder(commande._id!).subscribe(() => this.chargerCommandes());
    }
  }

  // Libellé des boutons d'action
  libelleAction(statut: string): string {
    const libelles: { [cle: string]: string } = {
      acceptee: '✔ Accepter',
      annulee: '✖ Refuser / Annuler',
      en_preparation: '→ En préparation',
      en_livraison: '→ En livraison',
      livree: '→ Livrée'
    };
    return libelles[statut];
  }
}
