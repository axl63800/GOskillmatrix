import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { Subject, takeUntil, combineLatest } from 'rxjs';

import { TeamService } from '../../core/services/team.service';
import { SkillService } from '../../core/services/skill.service';
import { DashboardStateService, DashboardStats } from '../../core/services/dashboard-state.service';
import { SkillGap } from '../../core/models';

/**
 * Alternative Dashboard Component using reactive state management
 * This version prevents ExpressionChangedAfterItHasBeenCheckedError by:
 * 1. Using reactive state management
 * 2. Immutable state updates
 * 3. OnPush change detection
 */
@Component({
  selector: 'app-dashboard-reactive',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    RouterModule,
    BaseChartDirective
  ],
  template: `
    <div class="dashboard-container" *ngIf="stats$ | async as stats">
      <h1>Dashboard</h1>
      
      <div class="stats-grid">
        <mat-card class="stat-card teams-card">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-icon-container">
                <i class="fas fa-users"></i>
                <div class="stat-badge">{{ stats.teamCount }}</div>
              </div>
              <div class="stat-info">
                <h2>{{ stats.teamCount }}</h2>
                <p>Teams Active</p>
                <small>{{ stats.activeTeamsPercentage }}% this month</small>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card skills-card">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-icon-container">
                <i class="fas fa-brain"></i>
                <div class="stat-badge">{{ stats.skillCount }}</div>
              </div>
              <div class="stat-info">
                <h2>{{ stats.skillCount }}</h2>
                <p>Skills Available</p>
                <small>{{ stats.skillsProgress }}% coverage</small>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card gaps-card">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-icon-container">
                <i class="fas fa-chart-line"></i>
                <div class="stat-badge alert">{{ stats.skillGapCount }}</div>
              </div>
              <div class="stat-info">
                <h2>{{ stats.skillGapCount }}</h2>
                <p>Skill Gaps</p>
                <small>{{ stats.gapSeverity }} priority</small>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card members-card">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-icon-container">
                <i class="fas fa-user-friends"></i>
                <div class="stat-badge">{{ stats.totalMembers }}</div>
              </div>
              <div class="stat-info">
                <h2>{{ stats.totalMembers }}</h2>
                <p>Team Members</p>
                <small>{{ stats.averageSkillLevel }} avg skill level</small>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="charts-section">
        <mat-card class="chart-card">
          <mat-card-header>
            <mat-card-title>Skill Gap Overview</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="chart-container" *ngIf="skillGapChartData">
              <canvas 
                baseChart
                [data]="skillGapChartData"
                [options]="chartOptions"
                [type]="chartType">
              </canvas>
            </div>
            <div *ngIf="!skillGapChartData && !stats.isLoading" class="loading-message">
              Loading chart data...
            </div>
            <div *ngIf="stats.isLoading" class="loading-message">
              <mat-spinner></mat-spinner>
              Loading dashboard...
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="quick-actions">
        <h2>Quick Actions</h2>
        <div class="action-buttons">
          <button mat-raised-button color="primary" routerLink="/teams">
            <i class="fas fa-users"></i>
            Manage Teams
          </button>
          <button mat-raised-button color="accent" routerLink="/skills">
            <i class="fas fa-brain"></i>
            Manage Skills
          </button>
          <button mat-raised-button color="warn" routerLink="/skill-gap">
            <i class="fas fa-chart-bar"></i>
            View Skill Gaps
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* Same styles as original dashboard component */
    .dashboard-container {
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
    }
    /* ... other styles ... */
  `]
})
export class DashboardReactiveComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  stats$ = this.dashboardState.stats$;
  skillGapChartData: ChartData<'bar'> | undefined;
  chartType: ChartType = 'bar';
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Gap Count'
        }
      },
      x: {
        title: {
          display: true,
          text: 'Skills'
        }
      }
    },
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    }
  };

  constructor(
    private teamService: TeamService,
    private skillService: SkillService,
    private dashboardState: DashboardStateService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDashboardData(): void {
    // Reset state
    this.dashboardState.resetStats();

    // Load all data in parallel
    combineLatest([
      this.teamService.getTeams(),
      this.skillService.getSkills(),
      this.skillService.getMySkillGaps()
    ]).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: ([teamsResponse, skills, skillGaps]) => {
        // Calculate total members
        const totalMembers = teamsResponse.data.reduce((total: number, team: any) => 
          total + (team.members ? team.members.length : 0), 0);

        // Update state with all data at once
        this.dashboardState.updateStats({
          teamCount: teamsResponse.data.length,
          skillCount: skills ? skills.length : 0,
          skillGapCount: skillGaps ? skillGaps.length : 0,
          totalMembers,
          isLoading: false
        });

        // Prepare chart data
        this.prepareChartData(skillGaps || []);
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.dashboardState.updateStats({ isLoading: false });
      }
    });
  }

  private prepareChartData(skillGaps: SkillGap[]): void {
    const skillNames = skillGaps.map(gap => gap.skill_name);
    const gapValues = skillGaps.map(gap => gap.gap);

    this.skillGapChartData = {
      labels: skillNames,
      datasets: [
        {
          label: 'Skill Gaps',
          data: gapValues,
          backgroundColor: 'rgba(244, 67, 54, 0.7)',
          borderColor: 'rgba(244, 67, 54, 1)',
          borderWidth: 1
        }
      ]
    };
  }
}
