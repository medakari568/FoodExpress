import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-profil',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profil.html',
})
export class Profil implements OnInit {

  user?: User;
  nouveauPassword = '';
  message = '';
  erreur = '';
  submitted = false;

  constructor(public auth: AuthService) {}

  ngOnInit(): void {
    this.auth.getProfil().subscribe(data => this.user = data);
  }

  enregistrer(formIsValid: boolean): void {
    this.submitted = true;
    this.message = '';
    this.erreur = '';
    if (!formIsValid || !this.user) return;

    const data: any = { nom: this.user.nom, prenom: this.user.prenom, telephone: this.user.telephone };
    if (this.nouveauPassword) data.password = this.nouveauPassword;

    this.auth.updateProfil(data).subscribe({
      next: (user) => {
        this.user = user;
        this.nouveauPassword = '';
        this.message = 'Profil mis à jour avec succès.';
      },
      error: (error) => this.erreur = error?.error?.message || 'Erreur lors de la mise à jour.'
    });
  }
}
