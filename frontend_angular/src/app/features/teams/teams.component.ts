import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { TeamService } from '../../core/services/team.service';
import { PermissionService } from '../../core/services/permission.service';
import { Team, TeamSkillGap } from '../../core/models';

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './teams.component.html',
  styleUrls: ['./teams.component.scss']
})
export class TeamsComponent implements OnInit {
  teams: Team[] = [];
  teamSkillGaps: Map<number, TeamSkillGap[]> = new Map();
  displayedColumns: string[] = ['name', 'description', 'memberCount', 'actions'];

  constructor(
    private teamService: TeamService,
    public permissionService: PermissionService,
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
        // Sort teams alphabetically by name
        this.teams = (response.data || []).sort((a, b) => 
          (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })
        );
        console.log('Teams array (sorted):', this.teams);
        // Load skill gaps for each team
        this.teams.forEach(team => {
          this.loadTeamSkillGaps(team.ID);
        });
      },
      error: (error) => {
        console.error('Error loading teams:', error);
        
        // If authentication error, redirect to login
        if (error.status === 401 || error.status === 403) {
          alert('Authentication required. Please log in.');
          this.router.navigate(['/login']);
        } else {
          alert('Error loading teams. Please try again.');
        }
      }
    });
  }

  loadTeamSkillGaps(teamId: number): void {
    this.teamService.getTeamSkillGaps(teamId).subscribe({
      next: (skillGaps) => {
        console.log(`Skill gaps loaded for team ${teamId}:`, skillGaps);
        this.teamSkillGaps.set(teamId, skillGaps);
      },
      error: (error) => {
        console.error(`Error loading skill gaps for team ${teamId}:`, error);
      }
    });
  }

  getTeamSkillGaps(teamId: number): TeamSkillGap[] {
    return this.teamSkillGaps.get(teamId) || [];
  }

  openTeamDialog(team?: Team): void {
    // Remplacé par une alerte simple - fonctionnalité de dialog supprimée pour éliminer Material Design
    alert('Team dialog functionality has been simplified. Please manage teams through the backend interface.');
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
      alert('Error: Invalid team ID');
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
          alert('Team deleted successfully');
          this.loadTeams();
        },
        error: (error) => {
          console.error('Error deleting team:', error);
          alert('Error deleting team');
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

  getSkillTooltip(teamSkill: any): string {
    const skillName = teamSkill.skill?.name || 'Unknown Skill';
    const level = teamSkill.requiredLevel || 1;
    const count = teamSkill.requiredCount || 1;
    
    const levelNames: { [key: number]: string } = {
      1: 'Beginner',
      2: 'Novice', 
      3: 'Intermediate',
      4: 'Advanced',
      5: 'Expert'
    };
    
    const levelName = levelNames[level] || 'Unknown';
    
    return `${skillName}: ${levelName} level (${count} person${count > 1 ? 's' : ''} needed)`;
  }

  getSkillGapTooltip(skillGap: TeamSkillGap): string {
    const skillName = skillGap.skillName || 'Unknown Skill';
    const level = skillGap.required || 1;
    const currentCount = skillGap.currentCount || 0;
    const requiredCount = skillGap.requiredCount || 1;
    const gap = skillGap.gap || 0;
    
    const levelNames: { [key: number]: string } = {
      1: 'Beginner',
      2: 'Novice', 
      3: 'Intermediate',
      4: 'Advanced',
      5: 'Expert'
    };
    
    const levelName = levelNames[level] || 'Unknown';
    const status = gap === 0 ? 'Fully staffed' : `${gap} resource${gap > 1 ? 's' : ''} needed`;
    
    return `${skillName}: ${levelName} level\nCurrent: ${currentCount}, Required: ${requiredCount}\n${status}`;
  }

  getResourcesBadgeClass(skillGap: TeamSkillGap): string {
    if (skillGap.gap === 0) {
      return 'sufficient';
    } else {
      return 'insufficient';
    }
  }
}
