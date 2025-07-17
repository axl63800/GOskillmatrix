import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router, RouterModule } from '@angular/router';
import { TeamService } from '../../core/services/team.service';
import { Team } from '../../core/models';
// import { TeamDialogComponent } from './team-dialog.component'; // Temporarily disabled

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatDialogModule,
    MatSnackBarModule,
    RouterModule
  ],
  template: `
    <div class="teams-container">
      <div class="header">
        <div class="header-content">
          <div class="title-section">
            <i class="fas fa-users header-icon"></i>
            <h1>Teams Management</h1>
            <div class="team-count-badge">{{ teams.length }} teams</div>
          </div>
          <button mat-raised-button color="primary" (click)="openTeamDialog()" class="add-button">
            <i class="fas fa-plus"></i>
            Add Team
          </button>
        </div>
      </div>

      <div class="teams-grid">
        <mat-card *ngFor="let team of teams" class="team-card" (click)="viewTeamDetails(team.ID)">
          <div class="team-header">
            <div class="team-avatar">
              <i class="{{ getTeamIcon(team.name) }}"></i>
            </div>
            <div class="team-info">
              <h3>{{ team.name }}</h3>
              <p class="team-description">{{ team.description }}</p>
            </div>
          </div>
          
          <mat-card-content class="team-content">
            <div class="team-stats">
              <div class="stat-item">
                <i class="fas fa-user-friends"></i>
                <span>{{ team.members?.length || 0 }} members</span>
              </div>
              <div class="stat-item">
                <i class="fas fa-calendar-alt"></i>
                <span>{{ getFormattedDate(team.CreatedAt) }}</span>
              </div>
            </div>
            
            <div class="members-preview" *ngIf="team.members && team.members.length > 0">
              <div class="members-avatars">
                <div 
                  class="member-avatar" 
                  *ngFor="let member of team.members.slice(0, 3); let i = index"
                  [style.z-index]="10 - i"
                  [title]="member.name">
                  {{ getInitials(member.name) }}
                </div>
                <div class="more-members" *ngIf="team.members.length > 3">
                  +{{ team.members.length - 3 }}
                </div>
              </div>
            </div>
          </mat-card-content>
          
          <mat-card-actions class="team-actions">
            <button mat-button color="primary" (click)="editTeam(team, $event)">
              <i class="fas fa-edit"></i>
              Edit
            </button>
            <button mat-button color="accent" (click)="viewTeamDetails(team.ID, $event)">
              <i class="fas fa-eye"></i>
              View
            </button>
            <button mat-button color="warn" (click)="deleteTeam(team, $event)">
              <i class="fas fa-trash"></i>
              Delete
            </button>
          </mat-card-actions>
        </mat-card>
        
        <div *ngIf="teams.length === 0" class="no-teams">
          <i class="fas fa-users-slash"></i>
          <h3>No teams yet</h3>
          <p>Create your first team to get started!</p>
          <button mat-raised-button color="primary" (click)="openTeamDialog()">
            <i class="fas fa-plus"></i>
            Create First Team
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .teams-container {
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

    .team-count-badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .add-button {
      border-radius: 12px;
      padding: 12px 20px;
      font-weight: 500;
    }

    .teams-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }

    .team-card {
      border-radius: 16px;
      overflow: hidden;
      transition: all 0.3s ease;
      cursor: pointer;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
    }

    .team-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 12px 35px rgba(0,0,0,0.15);
    }

    .team-header {
      display: flex;
      align-items: center;
      padding: 20px 20px 10px;
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }

    .team-avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 15px;
      backdrop-filter: blur(10px);
    }

    .team-avatar i {
      font-size: 2rem;
    }

    .stat-item i {
      font-size: 1.2rem;
      width: 1.2rem;
    }

    .no-teams i {
      font-size: 4rem;
      color: #ccc;
      margin-bottom: 20px;
    }

    .team-info h3 {
      margin: 0 0 5px;
      font-size: 1.3rem;
      font-weight: 600;
    }

    .team-description {
      margin: 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }

    .team-content {
      padding: 20px !important;
    }

    .team-stats {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9rem;
      color: #666;
    }

    .members-preview {
      margin-top: 15px;
    }

    .members-avatars {
      display: flex;
      align-items: center;
    }

    .member-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: 600;
      margin-right: -8px;
      border: 2px solid white;
      position: relative;
    }

    .more-members {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #f5f5f5;
      color: #666;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.7rem;
      font-weight: 600;
      border: 2px solid white;
      margin-left: 8px;
    }

    .team-actions {
      padding: 0 20px 20px !important;
      display: flex;
      justify-content: space-between;
    }

    .team-actions button {
      flex: 1;
      margin: 0 5px;
      border-radius: 8px;
    }

    .no-teams {
      grid-column: 1 / -1;
      text-align: center;
      padding: 60px 20px;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .no-teams h3 {
      color: #666;
      margin: 10px 0;
    }

    .no-teams p {
      color: #999;
      margin-bottom: 30px;
    }
  `]
})
export class TeamsComponent implements OnInit {
  teams: Team[] = [];
  displayedColumns: string[] = ['name', 'description', 'memberCount', 'actions'];

  constructor(
    private teamService: TeamService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTeams();
  }

  loadTeams(): void {
    console.log('Loading teams...');
    this.teamService.getTeams().subscribe({
      next: (response) => {
        console.log('Teams loaded successfully:', response);
        this.teams = response.data;
        console.log('Teams array:', this.teams);
      },
      error: (error) => {
        console.error('Error loading teams:', error);
        
        // If authentication error, redirect to login
        if (error.status === 401 || error.status === 403) {
          this.snackBar.open('Authentication required. Please log in.', 'Close', { duration: 3000 });
          this.router.navigate(['/login']);
        } else {
          this.snackBar.open('Error loading teams. Please try again.', 'Close', { duration: 5000 });
        }
      }
    });
  }

  openTeamDialog(team?: Team): void {
    // Temporarily disabled due to compilation issues
    // const dialogRef = this.dialog.open(TeamDialogComponent, {
    //   width: '500px',
    //   data: team
    // });

    // dialogRef.afterClosed().subscribe(result => {
    //   if (result) {
    //     this.loadTeams();
    //   }
    // });
    
    this.snackBar.open('Team dialog temporarily disabled', 'Close', { duration: 3000 });
  }

  editTeam(team: Team, event: Event): void {
    event.stopPropagation();
    this.openTeamDialog(team);
  }

  viewTeamDetails(teamId: number, event?: Event): void {
    console.log('viewTeamDetails called with teamId:', teamId, 'event:', event);
    
    if (event) {
      event.stopPropagation();
    }
    
    // Check if teamId is valid
    if (!teamId || isNaN(teamId)) {
      console.error('Invalid team ID:', teamId);
      console.log('Current teams array:', this.teams);
      this.snackBar.open('Error: Invalid team ID', 'Close', { duration: 3000 });
      return;
    }
    
    console.log('Navigating to team details with ID:', teamId);
    // Navigate to team details
    this.router.navigate(['/teams', teamId]);
  }

  deleteTeam(team: Team, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    
    if (confirm(`Are you sure you want to delete team "${team.name}"?`)) {
      this.teamService.deleteTeam(team.ID).subscribe({
        next: () => {
          this.snackBar.open('Team deleted successfully', 'Close', { duration: 3000 });
          this.loadTeams();
        },
        error: (error) => {
          console.error('Error deleting team:', error);
          this.snackBar.open('Error deleting team', 'Close', { duration: 5000 });
        }
      });
    }
  }

  getTeamIcon(teamName: string): string {
    const iconMap: { [key: string]: string } = {
      'development': 'fas fa-code',
      'design': 'fas fa-palette',
      'marketing': 'fas fa-bullhorn',
      'sales': 'fas fa-chart-line',
      'support': 'fas fa-headset',
      'hr': 'fas fa-user-friends',
      'finance': 'fas fa-calculator',
      'operations': 'fas fa-cogs'
    };

    const lowercaseName = teamName.toLowerCase();
    for (const [key, icon] of Object.entries(iconMap)) {
      if (lowercaseName.includes(key)) {
        return icon;
      }
    }
    
    return 'fas fa-users';
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  getFormattedDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  }
}
