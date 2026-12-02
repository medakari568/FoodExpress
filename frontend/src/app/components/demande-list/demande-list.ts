import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DemandeService } from '../../services/demande.service';
import { AuthService } from '../../services/auth.service';
import { Demande } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-demande-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './demande-list.html',
  styleUrl: './demande-list.css',
})
export class DemandeList implements OnInit {

  demandes: Demande[] = [];
  loading = true;

  constructor(private demandeService: DemandeService, public auth: AuthService) {}

  ngOnInit(): void {
    this.chargerDemandes();
  }

  // Client : ses demandes. Restaurateur : les demandes ouvertes. Admin : toutes.
  chargerDemandes(): void {
    this.demandeService.getDemandes().subscribe({
      next: (data) => {
        this.demandes = data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  annuler(d: Demande): void {
    if (confirm(`Annuler la demande « ${d.titre} » ?`)) {
      this.demandeService.updateDemande(d._id!, { ...d, statut: 'annulee' }).subscribe(() => this.chargerDemandes());
    }
  }

  supprimer(d: Demande): void {
    if (confirm(`Supprimer définitivement la demande « ${d.titre} » et ses offres ?`)) {
      this.demandeService.deleteDemande(d._id!).subscribe({
        next: () => this.chargerDemandes(),
        error: (error) => alert(error?.error?.message || 'Erreur lors de la suppression')
      });
    }
  }
}
