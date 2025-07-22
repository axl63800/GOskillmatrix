import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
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
    BaseChartDirective
  ],
  templateUrl: './skill-gap.component.html',
  styleUrls: ['./skill-gap.component.scss']
})
export class SkillGapComponent implements OnInit {
  skillGaps: SkillGap[] = [];
  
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
    private teamService: TeamService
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
            alert('Error loading skill gap data');
            this.skillGaps = [];
            this.calculateSummary();
            this.prepareChartData();
          }
        });
      },
      error: (error: any) => {
        console.error('Error loading teams:', error);
        alert('Error loading teams');
        this.skillGaps = [];
        this.calculateSummary();
        this.prepareChartData();
      }
    });
  }

  refreshData(): void {
    this.loadSkillGaps();
    // Suppression de la notification pour éliminer Material Design - utilisez la console
    console.log('Data refreshed');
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
