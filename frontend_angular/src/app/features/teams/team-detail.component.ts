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
import { Team, TeamSkill } from '../../core/models';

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
  template: `
    <div class="team-detail-container" *ngIf="team">
      <div class="header">
        <button mat-icon-button (click)="goBack()">
          <i class="fas fa-arrow-left"></i>
        </button>
        <h1>{{ team.name }}</h1>
      </div>

      <div class="team-info">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Team Information</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p><strong>Name:</strong> {{ team.name }}</p>
            <p><strong>Description:</strong> {{ team.description }}</p>
            <p><strong>Members:</strong> {{ team.members?.length || 0 }}</p>
            <p><strong>Created:</strong> {{ team.CreatedAt | date }}</p>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="members-section">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Team Members</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div *ngIf="team.members && team.members.length > 0; else noMembers">
              <table mat-table [dataSource]="team.members" class="members-table">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Name</th>
                  <td mat-cell *matCellDef="let member">{{ member.name }}</td>
                </ng-container>

                <ng-container matColumnDef="email">
                  <th mat-header-cell *matHeaderCellDef>Email</th>
                  <td mat-cell *matCellDef="let member">{{ member.email }}</td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="memberColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: memberColumns;"></tr>
              </table>
            </div>
            <ng-template #noMembers>
              <div class="no-data">
                <i class="fas fa-user-slash"></i>
                <p>No members in this team yet.</p>
              </div>
            </ng-template>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="skills-section">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Required Skills</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div *ngIf="teamSkills && teamSkills.length > 0; else noSkills">
              <table mat-table [dataSource]="teamSkills" class="skills-table">
                <ng-container matColumnDef="skillName">
                  <th mat-header-cell *matHeaderCellDef>Skill</th>
                  <td mat-cell *matCellDef="let teamSkill">{{ teamSkill.skill?.name }}</td>
                </ng-container>

                <ng-container matColumnDef="requiredLevel">
                  <th mat-header-cell *matHeaderCellDef>Required Level</th>
                  <td mat-cell *matCellDef="let teamSkill">{{ teamSkill.required_level }}</td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="skillColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: skillColumns;"></tr>
              </table>
            </div>
            <ng-template #noSkills>
              <div class="no-data">
                <i class="fas fa-brain"></i>
                <p>No skill requirements defined for this team.</p>
              </div>
            </ng-template>
          </mat-card-content>
        </mat-card>
      </div>
    </div>

    <div *ngIf="!team" class="loading">
      <p>Loading team details...</p>
    </div>
  `,
  styles: [`
    .team-detail-container {
      padding: 20px;
    }

    .header {
      display: flex;
      align-items: center;
      margin-bottom: 20px;
    }

    .header h1 {
      margin: 0 0 0 10px;
    }

    .team-info,
    .members-section,
    .skills-section {
      margin-bottom: 20px;
    }

    .members-table,
    .skills-table {
      width: 100%;
    }

    .no-data {
      text-align: center;
      padding: 30px;
      color: #666;
    }

    .no-data i {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 15px;
      display: block;
    }

    .loading {
      text-align: center;
      padding: 50px;
      color: #666;
    }
  `]
})
export class TeamDetailComponent implements OnInit {
  team: Team | null = null;
  teamSkills: TeamSkill[] = [];
  memberColumns: string[] = ['name', 'email'];
  skillColumns: string[] = ['skillName', 'requiredLevel'];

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
        this.loadTeamSkills(teamId);
      },
      error: (error) => {
        console.error('Error loading team:', error);
        this.snackBar.open('Error loading team details', 'Close', { duration: 5000 });
        this.router.navigate(['/teams']);
      }
    });
  }

  loadTeamSkills(teamId: number): void {
    console.log('Loading team skills for ID:', teamId);
    this.skillService.getTeamSkills(teamId).subscribe({
      next: (response) => {
        console.log('Team skills loaded successfully:', response);
        this.teamSkills = response.data || [];
        console.log('Team skills assigned:', this.teamSkills);
      },
      error: (error) => {
        console.error('Error loading team skills:', error);
        this.teamSkills = []; // Initialize as empty array on error
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/teams']);
  }
}
