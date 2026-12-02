import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login {

  email = '';
  password = '';
  erreur = '';
  submitted = false;
  submitting = false;
  sessionExpiree = false;

  constructor(private auth: AuthService, private router: Router, route: ActivatedRoute) {
    // ?expire=1 : l'utilisateur a été déconnecté automatiquement
    this.sessionExpiree = route.snapshot.queryParamMap.has('expire');
  }

  connexion(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;

    this.submitting = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.submitting = false;
        // Redirection vers l'espace correspondant au rôle
        this.router.navigate([this.auth.pageAccueil()]);
      },
      error: (error) => {
        this.submitting = false;
        this.erreur = error?.error?.message || 'Connexion impossible. Le serveur est-il démarré ?';
      }
    });
  }
}
