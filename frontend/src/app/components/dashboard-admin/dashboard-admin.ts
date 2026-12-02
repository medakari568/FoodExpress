import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StatsService } from '../../services/stats.service';

@Component({
  // Angular 22 utilise OnPush par défaut : Eager garde le comportement classique
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dashboard-admin',
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-admin.html',
})
export class DashboardAdmin implements OnInit {

  stats: any;

  constructor(private statsService: StatsService) {}

  ngOnInit(): void {
    this.statsService.getStatsAdmin().subscribe(data => this.stats = data);
  }
}
