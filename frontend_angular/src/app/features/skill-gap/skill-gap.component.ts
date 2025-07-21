import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { SkillService } from '../../core/services/skill.service';
import { TeamService } from '../../core/services/team.service';
import { SkillGap, Team } from '../../core/models';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-skill-gap',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatTableModule,
    MatSnackBarModule,
    BaseChartDirective
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div class="header-content">
          <div class="title-section">
            <i class="fas fa-chart-line header-icon"></i>
            <h1 class="page-title">Skill Gap Analysis</h1>
            <div class="count-badge gaps-badge">{{ totalGaps }} gaps found</div>
          </div>
          <button mat-raised-button color="primary" (click)="refreshData()" class="action-button">
            <i class="fas fa-sync-alt"></i>
            Refresh
          </button>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="responsive-grid grid-3-cols">
        <mat-card class="summary-card danger modern-card">
          <mat-card-content>
            <div class="summary-content">
              <i class="fas fa-exclamation-triangle summary-icon"></i>
              <div class="summary-info">
                <h2>{{ totalGaps }}</h2>
                <p>Total Skill Gaps</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="summary-card info modern-card">
          <mat-card-content>
            <div class="summary-content">
              <i class="fas fa-brain summary-icon"></i>
              <div class="summary-info">
                <h2>{{ uniqueSkills }}</h2>
                <p>Skills with Gaps</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="summary-card primary modern-card">
          <mat-card-content>
            <div class="summary-content">
              <i class="fas fa-users summary-icon"></i>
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
        <mat-card class="modern-card">
          <div class="card-header-gradient">
            <h3 class="card-title">Skill Gap Overview by Team</h3>
          </div>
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
        <mat-card class="modern-card">
          <div class="card-header-gradient">
            <h3 class="card-title">Detailed Skill Gap Analysis</h3>
          </div>
          <mat-card-content>
            <div class="table-container">
              <table mat-table [dataSource]="safeSkillGaps" class="skill-gaps-table">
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

            <div *ngIf="!skillGaps || skillGaps.length === 0" class="no-data">
              <i class="fas fa-chart-line no-data-icon"></i>
              <p>No skill gaps found. All teams meet their skill requirements!</p>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    /* Styles spécifiques Skill Gap - ultra optimisés */
    .chart-container {
      height: 400px;
      width: 100%;
      padding: 20px;
    }

    .loading-message {
      text-align: center;
      padding: 50px;
      color: #666;
      font-style: italic;
    }

    .table-container {
      width: 100%;
      overflow-x: auto;
      border-radius: 8px;
    }

    .skill-gaps-table {
      width: 100%;
      background: white;
    }

    .skill-gaps-table th {
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
      color: #495057;
      font-weight: 600;
    }

    .skill-gaps-table tr:nth-child(even) {
      background-color: #f8f9fa;
    }

    .skill-gaps-table tr:hover {
      background-color: #e3f2fd;
      transition: background-color 0.3s ease;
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

    @media (max-width: 768px) {
      .chart-container {
        height: 300px;
      }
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
    private teamService: TeamService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSkillGaps();
  }

  get safeSkillGaps(): SkillGap[] {
    return this.skillGaps || [];
  }

  loadSkillGaps(): void {
    // Load all teams first, then get skill gaps for each team
    this.teamService.getTeams().subscribe({
      next: (teamsResponse) => {
        const teams = teamsResponse.data || [];
        
        if (teams.length === 0) {
          this.skillGaps = [];
          this.calculateSummary();
          this.prepareChartData();
          return;
        }

        // Get skill gaps for all teams
        const teamSkillGapRequests = teams.map((team: Team) => 
          this.teamService.getTeamSkillGaps(team.ID)
        );

        forkJoin(teamSkillGapRequests).subscribe({
          next: (allTeamSkillGaps: any[][]) => {
            // Flatten all skill gaps and add team names
            this.skillGaps = [];
            
            allTeamSkillGaps.forEach((teamSkillGaps, index) => {
              const team = teams[index];
              
              if (teamSkillGaps && Array.isArray(teamSkillGaps)) {
                teamSkillGaps.forEach((gap: any) => {
                  this.skillGaps.push({
                    ...gap,
                    team_name: team.name,
                    team_id: team.ID,
                    skill_name: gap.skillName || gap.skill_name,
                    required_level: gap.required || gap.required_level,
                    current_count: gap.currentCount || gap.current_count
                  });
                });
              }
            });

            console.log('All team skill gaps loaded:', this.skillGaps);
            this.calculateSummary();
            this.prepareChartData();
          },
          error: (error: any) => {
            console.error('Error loading team skill gaps:', error);
            this.snackBar.open('Error loading skill gap data', 'Close', { duration: 5000 });
            this.skillGaps = [];
            this.calculateSummary();
            this.prepareChartData();
          }
        });
      },
      error: (error: any) => {
        console.error('Error loading teams:', error);
        this.snackBar.open('Error loading teams', 'Close', { duration: 5000 });
        this.skillGaps = [];
        this.calculateSummary();
        this.prepareChartData();
      }
    });
  }

  refreshData(): void {
    this.loadSkillGaps();
    this.snackBar.open('Data refreshed', 'Close', { duration: 2000 });
  }

  private calculateSummary(): void {
    if (!this.skillGaps || !Array.isArray(this.skillGaps)) {
      this.totalGaps = 0;
      this.uniqueSkills = 0;
      this.affectedTeams = 0;
      return;
    }
    
    this.totalGaps = this.skillGaps.filter(gap => gap?.gap > 0).length;
    this.uniqueSkills = new Set(this.skillGaps.map(gap => gap?.skill_id).filter(id => id)).size;
    this.affectedTeams = new Set(this.skillGaps.map(gap => gap?.team_id).filter(id => id)).size;
  }

  private prepareChartData(): void {
    if (!this.skillGaps || !Array.isArray(this.skillGaps)) {
      this.chartData = {
        labels: [],
        datasets: [{
          label: 'Total Skill Gaps',
          data: [],
          backgroundColor: 'rgba(244, 67, 54, 0.7)',
          borderColor: 'rgba(244, 67, 54, 1)',
          borderWidth: 1
        }]
      };
      return;
    }

    // Group gaps by team
    const teamGaps = this.skillGaps.reduce((acc, gap) => {
      if (!gap?.team_name) return acc;
      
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
