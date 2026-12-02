import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './components/navbar/navbar';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  // (la vue se met à jour automatiquement après chaque réponse HTTP)
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterOutlet, Navbar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
