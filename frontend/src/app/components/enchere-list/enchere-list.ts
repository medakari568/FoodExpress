import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EnchereService } from '../../services/enchere.service';
import { Enchere } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-enchere-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './enchere-list.html',
})
export class EnchereList implements OnInit {

  encheres: Enchere[] = [];

  constructor(private enchereService: EnchereService) {}

  ngOnInit(): void {
    this.chargerEncheres();
  }

  chargerEncheres(): void {
    this.enchereService.getMesEncheres().subscribe(data => this.encheres = data);
  }

  // Relancer : le prix repart du prix de départ, à partir de maintenant
  relancer(e: Enchere): void {
    const quantite = e.quantite > 0 ? e.quantite : 1;
    this.enchereService.updateEnchere(e._id!, { relancer: true, quantite }).subscribe({
      next: () => this.chargerEncheres(),
      error: (error) => alert(error?.error?.message || 'Erreur')
    });
  }

  arreter(e: Enchere): void {
    this.enchereService.updateEnchere(e._id!, { statut: 'terminee' }).subscribe(() => this.chargerEncheres());
  }

  supprimer(e: Enchere): void {
    if (confirm(`Supprimer l'enchère sur « ${e.plat?.nom} » ?`)) {
      this.enchereService.deleteEnchere(e._id!).subscribe(() => this.chargerEncheres());
    }
  }
}
