import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EnchereService } from '../../services/enchere.service';
import { AuthService } from '../../services/auth.service';
import { Enchere, prixEnchere, secondesAvantBaisse } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-anti-gaspi',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './anti-gaspi.html',
  styleUrl: './anti-gaspi.css',
})
export class AntiGaspi implements OnInit, OnDestroy {

  encheres: Enchere[] = [];
  maintenant = Date.now();
  adresse = '';
  achatEnCours = '';
  loading = true;

  private horloge?: ReturnType<typeof setInterval>;
  private rafraichissement?: ReturnType<typeof setInterval>;

  constructor(
    private enchereService: EnchereService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.chargerEncheres();
    // L'horloge fait baisser les prix à l'écran chaque seconde
    this.horloge = setInterval(() => this.maintenant = Date.now(), 1000);
    // On recharge depuis le serveur pour voir les portions vendues aux autres clients
    this.rafraichissement = setInterval(() => this.chargerEncheres(), 15000);
  }

  ngOnDestroy(): void {
    clearInterval(this.horloge);
    clearInterval(this.rafraichissement);
  }

  chargerEncheres(): void {
    this.enchereService.getEncheres().subscribe({
      next: (data) => {
        this.encheres = data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  prix(e: Enchere): number {
    return prixEnchere(e, this.maintenant);
  }

  secondes(e: Enchere): number {
    return secondesAvantBaisse(e, this.maintenant);
  }

  // Pourcentage de réduction par rapport au prix de départ
  reduction(e: Enchere): number {
    return Math.round((1 - this.prix(e) / e.prixDepart) * 100);
  }

  // Avancement de la barre : du prix de départ (0 %) au prix plancher (100 %)
  avancement(e: Enchere): number {
    return Math.round(((e.prixDepart - this.prix(e)) / (e.prixDepart - e.prixPlancher)) * 100);
  }

  acheter(e: Enchere): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.adresse.trim().length < 5) {
      alert("Saisissez d'abord votre adresse de livraison en haut de la page.");
      return;
    }
    if (!confirm(`Acheter « ${e.plat.nom} » au prix actuel (${this.prix(e)} DT) ?`)) return;

    this.achatEnCours = e._id!;
    this.enchereService.acheter(e._id!, this.adresse).subscribe({
      next: (commande) => {
        this.achatEnCours = '';
        alert(`Bravo ! Vous l'avez eu pour ${commande.sousTotal} DT au lieu de ${e.prixDepart} DT.`);
        this.router.navigate(['/mes-commandes']);
      },
      error: (error) => {
        this.achatEnCours = '';
        alert(error?.error?.message || "Erreur lors de l'achat");
        this.chargerEncheres();
      }
    });
  }
}
