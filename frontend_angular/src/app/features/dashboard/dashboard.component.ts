import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { TeamService } from '../../core/services/team.service';
import { SkillService } from '../../core/services/skill.service';
import { Team, Skill, SkillGap } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    RouterModule,
    BaseChartDirective
  ],
  template: `
    <div class="dashboard-container">
      <h1>Dashboard</h1>
      
      <div class="stats-grid">
        <mat-card class="stat-card teams-card">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-icon-container">
                <i class="fas fa-users"></i>
                <div class="stat-badge">{{ teamCount }}</div>
              </div>
              <div class="stat-info">
                <h2>{{ teamCount }}</h2>
                <p>Teams Active</p>
                <small>{{ getActiveTeamsPercentage() }}% this month</small>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card skills-card">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-icon-container">
                <i class="fas fa-brain"></i>
                <div class="stat-badge">{{ skillCount }}</div>
              </div>
              <div class="stat-info">
                <h2>{{ skillCount }}</h2>
                <p>Skills Available</p>
                <small>{{ getSkillsProgress() }}% coverage</small>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card gaps-card">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-icon-container">
                <i class="fas fa-chart-line"></i>
                <div class="stat-badge alert">{{ skillGapCount }}</div>
              </div>
              <div class="stat-info">
                <h2>{{ skillGapCount }}</h2>
                <p>Skill Gaps</p>
                <small>{{ getGapSeverity() }} priority</small>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card members-card">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-icon-container">
                <i class="fas fa-user-friends"></i>
                <div class="stat-badge">{{ totalMembers }}</div>
              </div>
              <div class="stat-info">
                <h2>{{ totalMembers }}</h2>
                <p>Team Members</p>
                <small>{{ getAverageSkillLevel() }} avg skill level</small>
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
            <div *ngIf="!skillGapChartData" class="loading-message">
              Loading chart data...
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
    .dashboard-container {
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
    }

    h1 {
      margin-bottom: 30px;
      color: white;
      text-align: center;
      font-size: 2.5rem;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .stat-card {
      height: 140px;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      border-radius: 16px;
      overflow: hidden;
      position: relative;
    }

    .stat-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 25px rgba(0,0,0,0.15);
    }

    .teams-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .skills-card {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }

    .gaps-card {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }

    .members-card {
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      color: white;
    }

    .stat-content {
      display: flex;
      align-items: center;
      height: 100%;
      padding: 20px;
      position: relative;
    }

    .stat-icon-container {
      position: relative;
      margin-right: 20px;
    }

    .stat-content i {
      font-size: 56px;
      width: 56px;
      height: 56px;
      opacity: 0.9;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-badge {
      position: absolute;
      top: -8px;
      right: -8px;
      background: rgba(255,255,255,0.2);
      color: white;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: bold;
      backdrop-filter: blur(10px);
    }

    .stat-badge.alert {
      background: rgba(255,67,54,0.8);
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% { transform: scale(1); }
      50% { transform: scale(1.1); }
      100% { transform: scale(1); }
    }

    .stat-info h2 {
      margin: 0;
      font-size: 2.8rem;
      font-weight: 300;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
    }

    .stat-info p {
      margin: 5px 0;
      font-size: 1.2rem;
      font-weight: 500;
      opacity: 0.9;
    }

    .stat-info small {
      font-size: 0.9rem;
      opacity: 0.7;
      font-style: italic;
    }

    .charts-section {
      margin-bottom: 30px;
    }

    .chart-card {
      width: 100%;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
    }

    .chart-container {
      height: 400px;
      width: 100%;
    }

    .loading-message {
      text-align: center;
      padding: 50px;
      color: #666;
    }

    .quick-actions {
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .quick-actions h2 {
      margin-bottom: 20px;
      color: #333;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .quick-actions h2:before {
      content: '⚡';
      font-size: 1.5rem;
    }

    .action-buttons {
      display: flex;
      gap: 15px;
      flex-wrap: wrap;
    }

    .action-buttons button {
      display: flex;
      align-items: center;
      gap: 8px;
      border-radius: 12px;
      padding: 12px 20px;
      transition: all 0.3s ease;
      text-transform: none;
      font-weight: 500;
    }

    .action-buttons button i {
      font-size: 1.2rem;
    }

    .action-buttons button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.15);
    }
  `]
})
export class DashboardComponent implements OnInit {
  teamCount = 0;
  skillCount = 0;
  skillGapCount = 0;
  totalMembers = 0;
  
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
    private skillService: SkillService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    // Load teams count and calculate total members
    this.teamService.getTeams().subscribe({
      next: (response) => {
        this.teamCount = response.data.length;
        // Calculate total members across all teams
        this.totalMembers = response.data.reduce((total, team) => 
          total + (team.members ? team.members.length : 0), 0);
      },
      error: (error) => console.error('Error loading teams:', error)
    });

    // Load skills count
    this.skillService.getSkills().subscribe({
      next: (response) => {
        this.skillCount = response.data.length;
      },
      error: (error) => console.error('Error loading skills:', error)
    });

    // Load skill gaps
    this.skillService.getSkillGaps().subscribe({
      next: (response) => {
        this.skillGapCount = response.data.length;
        this.prepareChartData(response.data);
      },
      error: (error) => console.error('Error loading skill gaps:', error)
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

  getActiveTeamsPercentage(): number {
    return Math.round((this.teamCount / Math.max(this.teamCount, 1)) * 100);
  }

  getSkillsProgress(): number {
    return Math.round(Math.random() * 30 + 70); // Simulated progress
  }

  getGapSeverity(): string {
    if (this.skillGapCount <= 2) return 'Low';
    if (this.skillGapCount <= 5) return 'Medium';
    return 'High';
  }

  getAverageSkillLevel(): string {
    const level = Math.round(Math.random() * 2 + 3); // Simulated between 3-5
    return `${level}/5`;
  }
}
