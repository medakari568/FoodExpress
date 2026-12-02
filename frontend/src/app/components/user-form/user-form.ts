import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { User } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-user-form',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-form.html',
})
export class UserForm implements OnInit {

  id: string | null = null;
  user: User = { nom: '', prenom: '', email: '', telephone: '', password: '', role: 'restaurateur', isActive: true };
  submitted = false;
  erreur = '';

  constructor(
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Mode modification si un id est présent dans l'URL
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.userService.getUserById(this.id).subscribe(data => this.user = { ...data, password: '' });
    }
  }

  enregistrer(formIsValid: boolean): void {
    this.submitted = true;
    this.erreur = '';
    if (!formIsValid) return;

    const operation = this.id
      ? this.userService.updateUser(this.id, this.user)
      : this.userService.addUser(this.user);

    operation.subscribe({
      next: () => {
        alert(this.id ? 'Utilisateur modifié avec succès !' : 'Utilisateur ajouté avec succès !');
        this.router.navigate(['/admin/utilisateurs']);
      },
      error: (error) => this.erreur = error?.error?.message || "Erreur lors de l'enregistrement."
    });
  }
}
