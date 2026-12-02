import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DemandeService } from '../../services/demande.service';
import { Demande } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-demande-form',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './demande-form.html',
})
export class DemandeForm implements OnInit {

  id: string | null = null;
  submitted = false;
  erreur = '';

  demande: Demande = {
    titre: '', description: '', nbPersonnes: 2, budget: 30, dateSouhaitee: '', adresseLivraison: ''
  };

  // Valeur minimale du champ date (maintenant)
  readonly maintenant = this.formatDate(new Date());

  constructor(
    private demandeService: DemandeService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.demandeService.getDemandeById(this.id).subscribe(data => {
        this.demande = { ...data, dateSouhaitee: this.formatDate(new Date(data.dateSouhaitee)) };
      });
    }
  }

  // Format attendu par <input type="datetime-local"> : AAAA-MM-JJTHH:MM (heure locale)
  formatDate(d: Date): string {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  enregistrer(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;

    const data = { ...this.demande, dateSouhaitee: new Date(this.demande.dateSouhaitee).toISOString() };
    const operation = this.id
      ? this.demandeService.updateDemande(this.id, data)
      : this.demandeService.addDemande(data);

    operation.subscribe({
      next: () => {
        alert(this.id ? 'Demande modifiée avec succès !' : 'Demande publiée : les restaurants peuvent maintenant vous faire une offre.');
        this.router.navigate(['/appels-offres']);
      },
      error: (error) => this.erreur = error?.error?.message || "Erreur lors de l'enregistrement."
    });
  }
}
