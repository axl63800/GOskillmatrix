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
    <div class="skill-gap-container">
      <div class="header">
        <div class="header-content">
          <div class="title-section">
            <i class="fas fa-chart-line header-icon"></i>
            <h1>Skill Gap Analysis</h1>
            <div class="gap-count-badge">{{ totalGaps }} gaps found</div>
          </div>
          <button mat-raised-button color="primary" (click)="refreshData()" class="refresh-button">
            <i class="fas fa-sync-alt"></i>
            Refresh
          </button>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="summary-section">
        <mat-card class="summary-card">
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

        <mat-card class="summary-card">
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

        <mat-card class="summary-card">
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
    .skill-gap-container {
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
    }

    .header {
      margin-bottom: 30px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      padding: 20px;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .title-section {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .header-icon {
      font-size: 2.5rem;
      width: 2.5rem;
      height: 2.5rem;
      color: #667eea;
    }

    .header h1 {
      margin: 0;
      color: #333;
      font-size: 2rem;
    }

    .gap-count-badge {
      background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
      color: white;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .refresh-button {
      border-radius: 12px;
      padding: 12px 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      font-weight: 500;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
      transition: all 0.3s ease;
    }

    .refresh-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
    }

    .refresh-button i {
      margin-right: 8px;
    }

    .summary-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .summary-card {
      height: 140px;
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      border-radius: 16px;
      overflow: hidden;
      position: relative;
      border: none;
    }

    .summary-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 25px rgba(0,0,0,0.15);
    }

    .summary-card:nth-child(1) {
      background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
      color: white;
    }

    .summary-card:nth-child(2) {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }

    .summary-card:nth-child(3) {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }

    .summary-content {
      display: flex;
      align-items: center;
      height: 100%;
      padding: 20px;
    }

    .summary-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-right: 20px;
      opacity: 0.9;
    }

    .summary-info h2 {
      margin: 0;
      font-size: 2.5rem;
      font-weight: 300;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
    }

    .summary-info p {
      margin: 0;
      font-size: 1.1rem;
      opacity: 0.9;
    }

    .chart-section,
    .table-section {
      margin-bottom: 30px;
    }

    .chart-section mat-card,
    .table-section mat-card {
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
      backdrop-filter: blur(10px);
      background: rgba(255, 255, 255, 0.95);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .chart-section mat-card-header,
    .table-section mat-card-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      margin: -16px -16px 20px -16px;
      padding: 20px;
      border-radius: 16px 16px 0 0;
    }

    .chart-section mat-card-title,
    .table-section mat-card-title {
      color: white;
      font-size: 1.5rem;
      font-weight: 500;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
    }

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

    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .status-badge.critical {
      background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
      color: white;
    }

    .status-badge.moderate {
      background: linear-gradient(135deg, #feca57 0%, #ff9ff3 100%);
      color: white;
    }

    .status-badge.minor {
      background: linear-gradient(135deg, #48dbfb 0%, #0abde3 100%);
      color: white;
    }

    .status-badge.good {
      background: linear-gradient(135deg, #1dd1a1 0%, #10ac84 100%);
      color: white;
    }

    .no-data {
      text-align: center;
      padding: 80px 20px;
      background: rgba(255, 255, 255, 0.9);
      border-radius: 16px;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .no-data-icon {
      font-size: 80px;
      margin-bottom: 20px;
      color: #667eea;
    }

    .no-data p {
      font-size: 1.3rem;
      color: #495057;
      margin: 0;
    }

    @media (max-width: 768px) {
      .skill-gap-container {
        padding: 10px;
      }
      
      .header h1 {
        font-size: 2rem;
      }
      
      .summary-section {
        grid-template-columns: 1fr;
      }
      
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
