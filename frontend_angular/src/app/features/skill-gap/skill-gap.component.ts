import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { SkillService } from '../../core/services/skill.service';
import { SkillGap } from '../../core/models';

@Component({
  selector: 'app-skill-gap',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSnackBarModule,
    BaseChartDirective
  ],
  template: `
    <div class="skill-gap-container">
      <div class="header">
        <h1>Skill Gap Analysis</h1>
        <button mat-raised-button color="primary" (click)="refreshData()">
          <mat-icon>refresh</mat-icon>
          Refresh
        </button>
      </div>

      <!-- Summary Cards -->
      <div class="summary-section">
        <mat-card class="summary-card">
          <mat-card-content>
            <div class="summary-content">
              <mat-icon color="warn">trending_down</mat-icon>
              <div class="summary-info">
                <h2>{{ totalGaps }}</h2>
                <p>Total Skill Gaps</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="summary-card">
          <mat-card-content>
            <div class="summary-content">
              <mat-icon color="accent">psychology</mat-icon>
              <div class="summary-info">
                <h2>{{ uniqueSkills }}</h2>
                <p>Skills with Gaps</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="summary-card">
          <mat-card-content>
            <div class="summary-content">
              <mat-icon color="primary">groups</mat-icon>
              <div class="summary-info">
                <h2>{{ affectedTeams }}</h2>
                <p>Affected Teams</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Chart Section -->
      <div class="chart-section">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Skill Gap Overview by Team</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="chart-container" *ngIf="chartData">
              <canvas 
                baseChart
                [data]="chartData"
                [options]="chartOptions"
                [type]="chartType">
              </canvas>
            </div>
            <div *ngIf="!chartData" class="loading-message">
              Loading chart data...
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Table Section -->
      <div class="table-section">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Detailed Skill Gap Analysis</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="table-container">
              <table mat-table [dataSource]="skillGaps" class="skill-gaps-table">
                <ng-container matColumnDef="teamName">
                  <th mat-header-cell *matHeaderCellDef>Team</th>
                  <td mat-cell *matCellDef="let gap">{{ gap.team_name }}</td>
                </ng-container>

                <ng-container matColumnDef="skillName">
                  <th mat-header-cell *matHeaderCellDef>Skill</th>
                  <td mat-cell *matCellDef="let gap">{{ gap.skill_name }}</td>
                </ng-container>

                <ng-container matColumnDef="requiredLevel">
                  <th mat-header-cell *matHeaderCellDef>Required Level</th>
                  <td mat-cell *matCellDef="let gap">{{ gap.required_level }}</td>
                </ng-container>

                <ng-container matColumnDef="currentCount">
                  <th mat-header-cell *matHeaderCellDef>Current Count</th>
                  <td mat-cell *matCellDef="let gap">{{ gap.current_count }}</td>
                </ng-container>

                <ng-container matColumnDef="gap">
                  <th mat-header-cell *matHeaderCellDef>Gap</th>
                  <td mat-cell *matCellDef="let gap" [class.critical-gap]="gap.gap > 5" [class.moderate-gap]="gap.gap > 2 && gap.gap <= 5" [class.minor-gap]="gap.gap > 0 && gap.gap <= 2">
                    {{ gap.gap }}
                  </td>
                </ng-container>

                <ng-container matColumnDef="status">
                  <th mat-header-cell *matHeaderCellDef>Status</th>
                  <td mat-cell *matCellDef="let gap">
                    <span class="status-badge" [class.critical]="gap.gap > 5" [class.moderate]="gap.gap > 2 && gap.gap <= 5" [class.minor]="gap.gap > 0 && gap.gap <= 2" [class.good]="gap.gap <= 0">
                      {{ getStatusText(gap.gap) }}
                    </span>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            </div>

            <div *ngIf="skillGaps.length === 0" class="no-data">
              <mat-icon>analytics</mat-icon>
              <p>No skill gaps found. All teams meet their skill requirements!</p>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .skill-gap-container {
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .header h1 {
      margin: 0;
    }

    .summary-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .summary-card {
      height: 120px;
    }

    .summary-content {
      display: flex;
      align-items: center;
      height: 100%;
    }

    .summary-content mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-right: 20px;
    }

    .summary-info h2 {
      margin: 0;
      font-size: 2.5rem;
      font-weight: 300;
    }

    .summary-info p {
      margin: 0;
      color: #666;
      font-size: 1.1rem;
    }

    .chart-section,
    .table-section {
      margin-bottom: 30px;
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

    .table-container {
      width: 100%;
      overflow-x: auto;
    }

    .skill-gaps-table {
      width: 100%;
    }

    .critical-gap {
      color: #d32f2f;
      font-weight: bold;
    }

    .moderate-gap {
      color: #f57c00;
      font-weight: bold;
    }

    .minor-gap {
      color: #fbc02d;
      font-weight: bold;
    }

    .status-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
    }

    .status-badge.critical {
      background-color: #ffebee;
      color: #d32f2f;
    }

    .status-badge.moderate {
      background-color: #fff3e0;
      color: #f57c00;
    }

    .status-badge.minor {
      background-color: #fffde7;
      color: #fbc02d;
    }

    .status-badge.good {
      background-color: #e8f5e8;
      color: #2e7d32;
    }

    .no-data {
      text-align: center;
      padding: 50px;
      color: #666;
    }

    .no-data mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 20px;
    }

    .no-data p {
      font-size: 1.2rem;
    }
  `]
})
export class SkillGapComponent implements OnInit {
  skillGaps: SkillGap[] = [];
  displayedColumns: string[] = ['teamName', 'skillName', 'requiredLevel', 'currentCount', 'gap', 'status'];
  
  totalGaps = 0;
  uniqueSkills = 0;
  affectedTeams = 0;

  chartData: ChartData<'bar'> | undefined;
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
          text: 'Teams'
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
    private skillService: SkillService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSkillGaps();
  }

  loadSkillGaps(): void {
    this.skillService.getSkillGaps().subscribe({
      next: (response) => {
        this.skillGaps = response.data;
        this.calculateSummary();
        this.prepareChartData();
      },
      error: (error) => {
        console.error('Error loading skill gaps:', error);
        this.snackBar.open('Error loading skill gap data', 'Close', { duration: 5000 });
      }
    });
  }

  refreshData(): void {
    this.loadSkillGaps();
    this.snackBar.open('Data refreshed', 'Close', { duration: 2000 });
  }

  private calculateSummary(): void {
    this.totalGaps = this.skillGaps.filter(gap => gap.gap > 0).length;
    this.uniqueSkills = new Set(this.skillGaps.map(gap => gap.skill_id)).size;
    this.affectedTeams = new Set(this.skillGaps.map(gap => gap.team_id)).size;
  }

  private prepareChartData(): void {
    // Group gaps by team
    const teamGaps = this.skillGaps.reduce((acc, gap) => {
      if (!acc[gap.team_name]) {
        acc[gap.team_name] = 0;
      }
      if (gap.gap > 0) {
        acc[gap.team_name] += gap.gap;
      }
      return acc;
    }, {} as Record<string, number>);

    const teamNames = Object.keys(teamGaps);
    const gapValues = Object.values(teamGaps);

    this.chartData = {
      labels: teamNames,
      datasets: [
        {
          label: 'Total Skill Gaps',
          data: gapValues,
          backgroundColor: 'rgba(244, 67, 54, 0.7)',
          borderColor: 'rgba(244, 67, 54, 1)',
          borderWidth: 1
        }
      ]
    };
  }

  getStatusText(gap: number): string {
    if (gap > 5) return 'Critical';
    if (gap > 2) return 'Moderate';
    if (gap > 0) return 'Minor';
    return 'Good';
  }
}
