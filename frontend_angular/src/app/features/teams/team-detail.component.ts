import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TeamService } from '../../core/services/team.service';
import { SkillService } from '../../core/services/skill.service';
import { Team, TeamSkill, TeamSkillGap } from '../../core/models';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSnackBarModule
  ],
  templateUrl: './team-detail.component.html',
  styleUrls: ['./team-detail.component.scss']
})
export class TeamDetailComponent implements OnInit {
  team: Team | null = null;
  teamSkills: TeamSkill[] = [];
  teamSkillGaps: TeamSkillGap[] = [];
  memberColumns: string[] = ['name', 'email'];
  skillColumns: string[] = ['skillName', 'requiredLevel', 'requiredCount', 'currentCount', 'status'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teamService: TeamService,
    private skillService: SkillService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const teamId = this.route.snapshot.paramMap.get('id');
    if (teamId) {
      this.loadTeamDetails(+teamId);
    }
  }

  loadTeamDetails(teamId: number): void {
    console.log('Loading team details for ID:', teamId);
    this.teamService.getTeam(teamId).subscribe({
      next: (response) => {
        console.log('Team details loaded successfully:', response);
        this.team = response.data;
        console.log('Team assigned:', this.team);
        this.loadTeamSkillGaps(teamId);
      },
      error: (error) => {
        console.error('Error loading team:', error);
        this.snackBar.open('Error loading team details', 'Close', { duration: 5000 });
        this.router.navigate(['/teams']);
      }
    });
  }

  loadTeamSkillGaps(teamId: number): void {
    console.log('Loading team skill gaps for ID:', teamId);
    this.teamService.getTeamSkillGaps(teamId).subscribe({
      next: (skillGaps) => {
        console.log('Team skill gaps loaded successfully:', skillGaps);
        this.teamSkillGaps = skillGaps || [];
        console.log('Team skill gaps assigned:', this.teamSkillGaps);
      },
      error: (error) => {
        console.error('Error loading team skill gaps:', error);
        this.teamSkillGaps = []; // Initialize as empty array on error
      }
    });
  }

  getStatusClass(skillGap: TeamSkillGap): string {
    if (skillGap.gap === 0) {
      return 'status-sufficient';
    } else {
      return 'status-insufficient';
    }
  }

  getStatusText(skillGap: TeamSkillGap): string {
    if (skillGap.gap === 0) {
      return 'Fully Staffed';
    } else {
      return `${skillGap.gap} Needed`;
    }
  }

  goBack(): void {
    this.router.navigate(['/teams']);
  }
}
