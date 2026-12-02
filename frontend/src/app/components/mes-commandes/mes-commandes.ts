import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { Impact, StatsService } from '../../services/stats.service';
import { Order, SOURCES, STATUTS } from '../../models/models';

// Étapes affichées dans la frise de suivi
const ETAPES = [
  { cle: 'en_attente', libelle: 'En attente', icone: '🕒' },
  { cle: 'acceptee', libelle: 'Acceptée', icone: '✔' },
  { cle: 'en_preparation', libelle: 'En préparation', icone: '👨‍🍳' },
  { cle: 'en_livraison', libelle: 'En livraison', icone: '🛵' },
  { cle: 'livree', libelle: 'Livrée', icone: '🎉' }
];

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-mes-commandes',
  imports: [CommonModule, RouterLink],
  templateUrl: './mes-commandes.html',
  styleUrl: './mes-commandes.css',
})
export class MesCommandes implements OnInit, OnDestroy {

  commandes: Order[] = [];
  readonly statuts = STATUTS;
  readonly sources = SOURCES;
  readonly etapes = ETAPES;
  loading = true;
  impact?: Impact;
  derniereMaj?: Date;

  private suivi?: ReturnType<typeof setInterval>;

  constructor(private orderService: OrderService, private statsService: StatsService) {}

  ngOnInit(): void {
    this.chargerCommandes();
    // Suivi en direct : on interroge le serveur toutes les 5 secondes
    this.suivi = setInterval(() => this.chargerCommandes(), 5000);
  }

  ngOnDestroy(): void {
    clearInterval(this.suivi);
  }

  chargerCommandes(): void {
    this.orderService.getMyOrders().subscribe({
      next: (data) => {
        this.commandes = data;
        this.loading = false;
        this.derniereMaj = new Date();
      },
      error: () => this.loading = false
    });
    this.statsService.getMonImpact().subscribe(data => this.impact = data);
  }

  // Position de la commande dans la frise (-1 si annulée)
  indexEtape(c: Order): number {
    return this.etapes.findIndex(e => e.cle === c.statut);
  }

  // Une commande est « en cours » tant qu'elle n'est ni livrée ni annulée
  enCours(c: Order): boolean {
    return c.statut !== 'livree' && c.statut !== 'annulee';
  }

  // Le client peut annuler une commande tant qu'elle est en attente
  annuler(commande: Order): void {
    if (!confirm('Voulez-vous vraiment annuler cette commande ?')) return;

    this.orderService.updateStatus(commande._id!, 'annulee').subscribe({
      next: () => this.chargerCommandes(),
      error: (error) => alert(error?.error?.message || "Erreur lors de l'annulation")
    });
  }
}
