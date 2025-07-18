import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SkillService } from '../../core/services/skill.service';
import { PermissionService } from '../../core/services/permission.service';
import { Skill } from '../../core/models';
import { SkillDialogComponent } from './skill-dialog.component';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  template: `
    <div class="skills-container">
      <div class="header">
        <div class="header-content">
          <div class="title-section">
            <i class="fas fa-brain header-icon"></i>
            <h1>Skills Management</h1>
            <div class="skills-count-badge">{{ skills?.length || 0 }} skills</div>
          </div>
          <button mat-raised-button color="primary" (click)="openSkillDialog()" class="add-button" *ngIf="permissionService.canManageSkills()">
            <i class="fas fa-plus"></i>
            Add Skill
          </button>
        </div>
        <div class="admin-note" *ngIf="!permissionService.canManageSkills()">
          <i class="fas fa-info-circle"></i>
          <span>Note: You need ADMIN or SKILL_MANAGER role to manage skills. Contact your administrator for access.</span>
        </div>
      </div>

      <div class="skills-grid">
        <mat-card *ngFor="let skill of skills" class="skill-card">
          <div class="skill-header">
            <div class="skill-icon">
              <i class="{{ getSkillIcon(skill.name) }}"></i>
            </div>
            <div class="skill-info">
              <h3>{{ skill.name }}</h3>
              <p class="skill-description">{{ skill.description }}</p>
            </div>
          </div>
          
          <mat-card-content class="skill-content">
            <div class="skill-stats">
              <div class="stat-item">
                <i class="fas fa-calendar-alt"></i>
                <span>{{ getFormattedDate(skill.CreatedAt) }}</span>
              </div>
              <div class="stat-item">
                <i class="fas fa-chart-line"></i>
                <span>{{ getSkillPopularity(skill.name) }}</span>
              </div>
            </div>
            
            <div class="skill-level-indicator">
              <div class="level-label">Complexity Level</div>
              <div class="level-bar">
                <div class="level-fill" [style.width.%]="getSkillComplexity(skill.name)"></div>
              </div>
            </div>
          </mat-card-content>
          
          <mat-card-actions class="skill-actions" *ngIf="permissionService.canManageSkills()">
            <button mat-button color="primary" (click)="editSkill(skill)">
              <i class="fas fa-edit"></i>
              Edit
            </button>
            <button mat-button color="warn" (click)="deleteSkill(skill)">
              <i class="fas fa-trash"></i>
              Delete
            </button>
          </mat-card-actions>
        </mat-card>
        
        <div *ngIf="skills.length === 0" class="no-skills">
          <i class="fas fa-brain"></i>
          <h3>No skills yet</h3>
          <p>Create your first skill to get started!</p>
          <button mat-raised-button color="primary" (click)="openSkillDialog()">
            <i class="fas fa-plus"></i>
            Create First Skill
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .skills-container {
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

    .skills-count-badge {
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

    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }

    .skill-card {
      border-radius: 16px;
      overflow: hidden;
      transition: all 0.3s ease;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
    }

    .skill-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 12px 35px rgba(0,0,0,0.15);
    }

    .skill-header {
      display: flex;
      align-items: center;
      padding: 20px 20px 10px;
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }

    .skill-icon {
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

    .skill-icon i {
      font-size: 2rem;
    }

    .stat-item i {
      font-size: 1.2rem;
      width: 1.2rem;
    }

    .no-skills i {
      font-size: 4rem;
      color: #ccc;
      margin-bottom: 20px;
    }

    .skill-info h3 {
      margin: 0 0 5px;
      font-size: 1.3rem;
      font-weight: 600;
    }

    .skill-description {
      margin: 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }

    .skill-content {
      padding: 20px !important;
    }

    .skill-stats {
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

    .skill-level-indicator {
      margin-top: 15px;
    }

    .level-label {
      font-size: 0.8rem;
      color: #666;
      margin-bottom: 5px;
    }

    .level-bar {
      height: 8px;
      background: #f0f0f0;
      border-radius: 4px;
      overflow: hidden;
    }

    .level-fill {
      height: 100%;
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      transition: width 0.3s ease;
    }

    .skill-actions {
      padding: 0 20px 20px !important;
      display: flex;
      justify-content: space-between;
    }

    .skill-actions button {
      flex: 1;
      margin: 0 5px;
      border-radius: 8px;
    }

    .no-skills {
      grid-column: 1 / -1;
      text-align: center;
      padding: 60px 20px;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .no-skills h3 {
      color: #666;
      margin: 10px 0;
    }

    .no-skills p {
      color: #999;
      margin-bottom: 30px;
    }

    .admin-note {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.1);
      padding: 10px 15px;
      border-radius: 6px;
      margin-top: 15px;
      color: white;
      font-size: 0.9rem;
    }

    .admin-note i {
      color: #ffd700;
    }
  `]
})
export class SkillsComponent implements OnInit {
  skills: Skill[] = [];
  displayedColumns: string[] = ['name', 'description', 'createdAt', 'actions'];

  constructor(
    private skillService: SkillService,
    public permissionService: PermissionService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSkills();
  }

  loadSkills(): void {
    this.skillService.getSkills().subscribe({
      next: (skills) => {
        this.skills = skills || [];
        console.log('Skills loaded:', this.skills);
      },
      error: (error) => {
        console.error('Error loading skills:', error);
        this.snackBar.open('Error loading skills', 'Close', { duration: 5000 });
      }
    });
  }

  openSkillDialog(skill?: Skill): void {
    const dialogRef = this.dialog.open(SkillDialogComponent, {
      width: '500px',
      data: skill
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadSkills();
      }
    });
  }

  editSkill(skill: Skill): void {
    this.openSkillDialog(skill);
  }

  deleteSkill(skill: Skill): void {
    if (confirm(`Are you sure you want to delete skill "${skill.name}"?`)) {
      this.skillService.deleteSkill(skill.ID).subscribe({
        next: () => {
          this.snackBar.open('Skill deleted successfully', 'Close', { duration: 3000 });
          this.loadSkills();
        },
        error: (error) => {
          console.error('Error deleting skill:', error);
          this.snackBar.open('Error deleting skill', 'Close', { duration: 5000 });
        }
      });
    }
  }

  getSkillIcon(skillName: string): string {
    const iconMap: { [key: string]: string } = {
      'javascript': 'fab fa-js-square',
      'angular': 'fab fa-angular',
      'react': 'fab fa-react',
      'go': 'fas fa-code',
      'postgresql': 'fas fa-database',
      'docker': 'fab fa-docker',
      'python': 'fab fa-python',
      'java': 'fab fa-java',
      'css': 'fab fa-css3-alt',
      'html': 'fab fa-html5',
      'typescript': 'fas fa-code',
      'node': 'fab fa-node-js',
      'mongodb': 'fas fa-leaf',
      'kubernetes': 'fas fa-dharmachakra',
      'aws': 'fab fa-aws'
    };

    const lowercaseName = skillName.toLowerCase();
    for (const [key, icon] of Object.entries(iconMap)) {
      if (lowercaseName.includes(key)) {
        return icon;
      }
    }
    
    return 'fas fa-brain';
  }

  getFormattedDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  }

  getSkillPopularity(skillName: string): string {
    const popularSkills = ['javascript', 'python', 'java', 'react', 'angular'];
    const lowercaseName = skillName.toLowerCase();
    
    if (popularSkills.some(skill => lowercaseName.includes(skill))) {
      return 'High demand';
    }
    return 'Growing';
  }

  getSkillComplexity(skillName: string): number {
    const complexityMap: { [key: string]: number } = {
      'javascript': 70,
      'angular': 85,
      'react': 75,
      'go': 80,
      'postgresql': 75,
      'docker': 90,
      'python': 60,
      'java': 85,
      'css': 50,
      'html': 30
    };

    const lowercaseName = skillName.toLowerCase();
    for (const [key, complexity] of Object.entries(complexityMap)) {
      if (lowercaseName.includes(key)) {
        return complexity;
      }
    }
    
    return 65; // Default complexity
  }
}
