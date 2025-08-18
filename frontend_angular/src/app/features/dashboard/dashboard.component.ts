import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule, Router } from '@angular/router';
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
import { PermissionService } from '../../core/services/permission.service';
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
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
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
    private cdr: ChangeDetectorRef,
    private router: Router,
    private permissionService: PermissionService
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

  // Navigation methods for stat cards
  navigateToTeams(): void {
    this.router.navigate(['/teams']);
  }

  navigateToSkills(): void {
    this.router.navigate(['/skills']);
  }

  navigateToSkillGaps(): void {
    this.router.navigate(['/skill-gap']);
  }

  navigateToMembers(): void {
    // Check if user can manage users, otherwise redirect to teams
    this.permissionService.permissions$.subscribe(permissions => {
      if (permissions.canManageUsers) {
        this.router.navigate(['/user-management']);
      } else {
        // If user can't manage users, redirect to teams instead
        this.router.navigate(['/teams']);
      }
    }).unsubscribe();
  }
}
