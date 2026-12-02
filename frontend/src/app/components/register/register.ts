import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-register',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
})
export class Register {

  compte = { nom: '', prenom: '', email: '', telephone: '', password: '', confirmation: '' };
  erreur = '';
  submitted = false;
  submitting = false;

  constructor(private auth: AuthService, private router: Router) {}

  inscription(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;

    if (this.compte.password !== this.compte.confirmation) {
      this.erreur = 'La confirmation ne correspond pas au mot de passe.';
      return;
    }

    this.submitting = true;
    this.auth.register(this.compte).subscribe({
      next: () => {
        this.submitting = false;
        alert('Compte créé avec succès !');
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.submitting = false;
        this.erreur = error?.error?.message || "Erreur lors de l'inscription.";
      }
    });
  }
}
