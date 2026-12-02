import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/models';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-user-list',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-list.html',
})
export class UserList implements OnInit {

  users: User[] = [];
  recherche = '';

  constructor(private userService: UserService, public auth: AuthService) {}

  ngOnInit(): void {
    this.chargerUsers();
  }

  // Recherche côté serveur (nom, prénom ou email)
  chargerUsers(): void {
    this.userService.getUsers({ search: this.recherche }).subscribe(data => this.users = data);
  }

  // Activer ou désactiver un compte
  basculerActif(user: User): void {
    this.userService.updateUser(user._id!, { isActive: !user.isActive }).subscribe({
      next: () => this.chargerUsers(),
      error: (error) => alert(error?.error?.message || 'Erreur')
    });
  }

  supprimer(user: User): void {
    if (confirm(`Voulez-vous vraiment supprimer ${user.prenom} ${user.nom} ?`)) {
      this.userService.deleteUser(user._id!).subscribe({
        next: () => this.chargerUsers(),
        error: (error) => alert(error?.error?.message || 'Erreur lors de la suppression')
      });
    }
  }
}
