import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StatsService } from '../../services/stats.service';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dashboard-restaurateur',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-restaurateur.html',
})
export class DashboardRestaurateur implements OnInit {

  stats: any;

  constructor(private statsService: StatsService) {}

  ngOnInit(): void {
    this.statsService.getStatsRestaurateur().subscribe(data => this.stats = data);
  }
}
