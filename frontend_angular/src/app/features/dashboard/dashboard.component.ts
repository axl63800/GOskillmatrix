import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { 
  Chart, 
  ChartConfiguration, 
  ChartData, 
  ChartType,
  registerables
} from 'chart.js';
import { TeamService } from '../../core/services/team.service';
import { SkillService } from '../../core/services/skill.service';
import { AuthService } from '../../core/services/auth.service';
import { Team, Skill, SkillGap, ApiResponse } from '../../core/models';

// Register Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
                <small>{{ activeTeamsPercentage }}% this month</small>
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
                <small>{{ skillsProgress }}% coverage</small>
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
                <small>{{ gapSeverity }} priority</small>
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
                <small>{{ averageSkillLevel }} avg skill level</small>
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
            <div class="chart-container" *ngIf="skillGapChartData && skillGapCount > 0">
              <canvas 
                baseChart
                [data]="skillGapChartData"
                [options]="chartOptions"
                [type]="chartType">
              </canvas>
            </div>
            <div *ngIf="skillGapChartData && skillGapCount === 0" class="no-data-message">
              <mat-icon>check_circle</mat-icon>
              <p>No skill gaps detected!</p>
              <small>{{ hasJob ? 'You meet all requirements for your current job.' : 'You need to be assigned to a job to see skill gaps.' }}</small>
            </div>
            <div *ngIf="!skillGapChartData" class="loading-message">
              <mat-icon>hourglass_empty</mat-icon>
              <p>Loading skill gaps...</p>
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
          <button mat-raised-button color="secondary" routerLink="/jobs">
            <i class="fas fa-briefcase"></i>
            Manage Jobs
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

    .no-data-message {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 200px;
      color: #4caf50;
      text-align: center;
    }

    .no-data-message mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
    }

    .no-data-message p {
      font-size: 18px;
      margin: 0 0 8px 0;
      font-weight: 500;
    }

    .no-data-message small {
      font-size: 14px;
      color: #666;
      margin: 0;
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
  hasJob = false;
  
  // Cached calculated values to prevent ExpressionChangedAfterItHasBeenCheckedError
  activeTeamsPercentage = 0;
  skillsProgress = 0;
  gapSeverity = 'Low';
  averageSkillLevel = '3/5';
  
  skillGapChartData: ChartData<'bar'> | undefined;
  chartType: ChartType = 'bar';
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index'
    },
    scales: {
      y: {
        type: 'linear',
        beginAtZero: true,
        title: {
          display: true,
          text: 'Gap Count',
          color: '#666',
          font: {
            size: 12,
            weight: 'bold'
          }
        },
        grid: {
          color: 'rgba(0,0,0,0.1)'
        },
        ticks: {
          color: '#666'
        }
      },
      x: {
        type: 'category',
        title: {
          display: true,
          text: 'Skills',
          color: '#666',
          font: {
            size: 12,
            weight: 'bold'
          }
        },
        grid: {
          color: 'rgba(0,0,0,0.1)'
        },
        ticks: {
          color: '#666',
          maxRotation: 45
        }
      }
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#666',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#666',
        borderWidth: 1
      }
    },
    elements: {
      bar: {
        borderWidth: 1,
        borderRadius: 4
      }
    }
  };

  constructor(
    private teamService: TeamService,
    private skillService: SkillService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.calculateStaticValues();
    this.checkUserJob();
    this.loadDashboardData();
  }

  private calculateStaticValues(): void {
    // Calculate static values once to prevent expression change errors
    this.skillsProgress = Math.round(Math.random() * 30 + 70); // Simulated progress between 70-100
    this.averageSkillLevel = `${Math.round(Math.random() * 2 + 3)}/5`; // Simulated between 3-5
  }

  private checkUserJob(): void {
    // Check if user has a job assigned to determine if skill gaps can be calculated
    const user = this.authService.getCurrentUser();
    if (user) {
      this.hasJob = user.jobId != null;
      console.log('User has job:', this.hasJob, 'jobId:', user.jobId);
    } else {
      this.hasJob = false;
    }
    this.cdr.markForCheck();
  }

  private loadDashboardData(): void {
    // Load teams count and calculate total members
    this.teamService.getTeams().subscribe({
      next: (response: any) => {
        console.log('Teams response:', response);
        // Handle both ApiResponse<T> format and direct array
        const teams = Array.isArray(response) ? response : (response?.data || []);
        this.teamCount = teams.length;
        // Calculate total members across all teams
        this.totalMembers = teams.reduce((total: number, team: any) => 
          total + (team?.members?.length || 0), 0);
        
        // Update calculated values
        this.updateCalculatedValues();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading teams:', error);
        this.teamCount = 0;
        this.totalMembers = 0;
        this.updateCalculatedValues();
        this.cdr.markForCheck();
      }
    });

    // Load skills count
    this.skillService.getSkills().subscribe({
      next: (skills: Skill[]) => {
        console.log('Skills response:', skills);
        this.skillCount = skills.length;
        this.updateCalculatedValues();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading skills:', error);
        this.skillCount = 0;
        this.updateCalculatedValues();
        this.cdr.markForCheck();
      }
    });

    // Load skill gaps
    this.skillService.getMySkillGaps().subscribe({
      next: (response: any) => {
        console.log('Skill gaps response:', response);
        // Handle both ApiResponse<T> format and direct array
        const skillGaps = Array.isArray(response) ? response : (response?.data || []);
        this.skillGapCount = skillGaps.length;
        this.hasJob = skillGaps.length > 0 || (Array.isArray(response) && response.length >= 0);
        this.prepareChartData(skillGaps);
        this.updateCalculatedValues();
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading skill gaps:', error);
        // Check if error is due to no job assigned
        if (error.status === 404 || error.error?.error?.includes('job not found')) {
          this.hasJob = false;
        }
        this.skillGapCount = 0;
        this.prepareChartData([]);
        this.updateCalculatedValues();
        this.cdr.markForCheck();
      }
    });
  }

  private updateCalculatedValues(): void {
    // Update values that depend on loaded data
    this.activeTeamsPercentage = Math.round((this.teamCount / Math.max(this.teamCount, 1)) * 100);
    this.gapSeverity = this.calculateGapSeverity();
  }

  private calculateGapSeverity(): string {
    if (this.skillGapCount <= 2) return 'Low';
    if (this.skillGapCount <= 5) return 'Medium';
    return 'High';
  }

  private prepareChartData(skillGaps: SkillGap[]): void {
    // Ensure skillGaps is an array and has data
    if (!skillGaps || !Array.isArray(skillGaps) || skillGaps.length === 0) {
      this.skillGapChartData = {
        labels: ['No Data'],
        datasets: [
          {
            label: 'Skill Gaps',
            data: [0],
            backgroundColor: 'rgba(158, 158, 158, 0.7)',
            borderColor: 'rgba(158, 158, 158, 1)',
            borderWidth: 1
          }
        ]
      };
      return;
    }

    const skillNames = skillGaps.map(gap => gap?.skill_name || 'Unknown Skill');
    const gapValues = skillGaps.map(gap => gap?.gap || 0);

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
