import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AuthService } from '../../core/services/auth.service';
import { SkillService } from '../../core/services/skill.service';
import { JobService } from '../../core/services/job.service';
import { User, Skill, UserSkill, Job } from '../../core/models';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatDialogModule,
    MatSnackBarModule,
    MatSelectModule,
    MatFormFieldModule
  ],
  template: `
    <div class="profile-container">
      <div class="header">
        <div class="header-content">
          <div class="title-section">
            <i class="fas fa-user header-icon"></i>
            <h1>My Profile</h1>
          </div>
        </div>
      </div>

      <!-- User Information Card -->
      <div class="profile-section">
        <mat-card class="user-info-card">
          <mat-card-header>
            <div class="user-avatar">
              <i class="fas fa-user-circle"></i>
            </div>
            <mat-card-title>{{ currentUser?.name || 'User' }}</mat-card-title>
            <mat-card-subtitle>{{ currentUser?.email || 'email@example.com' }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="user-stats">
              <div class="stat-item">
                <i class="fas fa-brain"></i>
                <span>{{ userSkills.length }} Skills</span>
              </div>
              <div class="stat-item">
                <i class="fas fa-chart-line"></i>
                <span>{{ getAverageLevel() }} Avg Level</span>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Job Information Section -->
      <div class="job-section">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Job Information</mat-card-title>
            <button mat-raised-button color="primary" (click)="showJobSelection = true" *ngIf="!showJobSelection">
              <i class="fas fa-briefcase"></i>
              {{ currentUser?.jobId ? 'Change Job' : 'Select Job' }}
            </button>
          </mat-card-header>
          
          <mat-card-content>
            <div *ngIf="currentUser?.jobId && !showJobSelection" class="current-job">
              <div class="job-info">
                <i class="fas fa-briefcase job-icon"></i>
                <div>
                  <h3>{{ currentJobName || 'Loading job info...' }}</h3>
                  <p>{{ currentJobDescription || 'No description available' }}</p>
                </div>
              </div>
            </div>
            
            <div *ngIf="!currentUser?.jobId && !showJobSelection" class="no-job">
              <div class="no-job-message">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>No Job Assigned</h3>
                <p>You need to select a job to see skill gap analysis and get personalized recommendations.</p>
              </div>
            </div>
            
            <!-- Job Selection Form -->
            <div *ngIf="showJobSelection" class="job-selection-form">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Select Job</mat-label>
                <mat-select [(value)]="selectedJobId">
                  <mat-option [value]="null">-- No Job --</mat-option>
                  <mat-option *ngFor="let job of availableJobs" [value]="job.ID">
                    {{ job.name }} - {{ job.description }}
                  </mat-option>
                </mat-select>
              </mat-form-field>
              
              <div class="form-actions">
                <button mat-raised-button color="primary" (click)="updateUserJob()" [disabled]="selectedJobId === undefined">
                  <i class="fas fa-save"></i>
                  Update Job
                </button>
                <button mat-button (click)="cancelJobSelection()">
                  Cancel
                </button>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- My Skills Section -->
      <div class="skills-section">
        <mat-card>
          <mat-card-header>
            <mat-card-title>My Skills</mat-card-title>
            <button mat-raised-button color="primary" (click)="showAddSkill = true" *ngIf="!showAddSkill">
              <i class="fas fa-plus"></i>
              Add Skill
            </button>
          </mat-card-header>
          
          <!-- Add New Skill Form -->
          <div class="add-skill-form" *ngIf="showAddSkill">
            <mat-card-content>
              <h3>Add New Skill</h3>
              <div class="form-row">
                <mat-form-field appearance="outline" class="skill-select">
                  <mat-label>Select Skill</mat-label>
                  <mat-select [(value)]="newSkillId">
                    <mat-option *ngFor="let skill of availableSkills" [value]="skill.ID">
                      {{ skill.name }}
                    </mat-option>
                  </mat-select>
                </mat-form-field>
                
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Skill Level</mat-label>
                  <mat-select [(value)]="newSkillLevel">
                    <mat-option [value]="1">1 - Beginner</mat-option>
                    <mat-option [value]="2">2 - Novice</mat-option>
                    <mat-option [value]="3">3 - Intermediate</mat-option>
                    <mat-option [value]="4">4 - Advanced</mat-option>
                    <mat-option [value]="5">5 - Expert</mat-option>
                  </mat-select>
                </mat-form-field>
                
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Interest Level</mat-label>
                  <mat-select [(value)]="newSkillInterest">
                    <mat-option [value]="1">1 - Low</mat-option>
                    <mat-option [value]="2">2 - Limited</mat-option>
                    <mat-option [value]="3">3 - Moderate</mat-option>
                    <mat-option [value]="4">4 - High</mat-option>
                    <mat-option [value]="5">5 - Very High</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
              
              <div class="form-actions">
                <button mat-raised-button color="primary" (click)="addUserSkill()" [disabled]="!newSkillId">
                  <i class="fas fa-save"></i>
                  Add Skill
                </button>
                <button mat-button (click)="cancelAddSkill()">
                  Cancel
                </button>
              </div>
            </mat-card-content>
          </div>

          <!-- Skills List -->
          <mat-card-content>
            <div *ngIf="userSkills.length > 0; else noSkills">
              <div class="skills-grid">
                <div *ngFor="let userSkill of userSkills" class="skill-item">
                  <div class="skill-header">
                    <div class="skill-name">
                      <i class="{{ getSkillIcon(userSkill.skill?.name) }}"></i>
                      {{ userSkill.skill?.name || 'Unknown Skill' }}
                    </div>
                    <div class="skill-actions">
                      <button mat-icon-button color="primary" (click)="editUserSkill(userSkill)">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button mat-icon-button color="warn" (click)="deleteUserSkill(userSkill)">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                  
                  <!-- Edit Mode -->
                  <div *ngIf="editingSkill === userSkill" class="edit-mode">
                    <div class="edit-form">
                      <mat-form-field appearance="outline">
                        <mat-label>Skill Level</mat-label>
                        <mat-select [(value)]="editLevel">
                          <mat-option [value]="1">1 - Beginner</mat-option>
                          <mat-option [value]="2">2 - Novice</mat-option>
                          <mat-option [value]="3">3 - Intermediate</mat-option>
                          <mat-option [value]="4">4 - Advanced</mat-option>
                          <mat-option [value]="5">5 - Expert</mat-option>
                        </mat-select>
                      </mat-form-field>
                      
                      <mat-form-field appearance="outline">
                        <mat-label>Interest Level</mat-label>
                        <mat-select [(value)]="editInterest">
                          <mat-option [value]="1">1 - Low</mat-option>
                          <mat-option [value]="2">2 - Limited</mat-option>
                          <mat-option [value]="3">3 - Moderate</mat-option>
                          <mat-option [value]="4">4 - High</mat-option>
                          <mat-option [value]="5">5 - Very High</mat-option>
                        </mat-select>
                      </mat-form-field>
                      
                      <div class="edit-actions">
                        <button mat-button color="primary" (click)="saveEditedSkill()">
                          <i class="fas fa-save"></i> Save
                        </button>
                        <button mat-button (click)="cancelEdit()">
                          <i class="fas fa-times"></i> Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <!-- View Mode -->
                  <div *ngIf="editingSkill !== userSkill">
                    <div class="skill-level">
                      <span class="level-badge level-{{ userSkill.level }}">
                        Level {{ userSkill.level }}
                      </span>
                      <span class="level-name">{{ getLevelName(userSkill.level) }}</span>
                    </div>
                    
                    <div class="skill-interest">
                      <span class="interest-badge interest-{{ userSkill.interest }}">
                        Interest {{ userSkill.interest }}
                      </span>
                      <span class="interest-name">{{ getInterestName(userSkill.interest) }}</span>
                    </div>
                    
                    <div class="skill-progress">
                      <div class="progress-bar">
                        <div class="progress-fill" [style.width.%]="(userSkill.level / 5) * 100"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <ng-template #noSkills>
              <div class="no-skills">
                <i class="fas fa-brain"></i>
                <h3>No skills added yet</h3>
                <p>Add your first skill to get started!</p>
              </div>
            </ng-template>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .profile-container {
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
    }

    .header {
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 20px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .title-section {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .header-icon {
      font-size: 2rem;
      color: #667eea;
    }

    .profile-section,
    .job-section,
    .skills-section {
      margin-bottom: 20px;
    }

    .user-info-card {
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .user-avatar i {
      font-size: 4rem;
      color: #667eea;
    }

    .user-stats {
      display: flex;
      gap: 20px;
      margin-top: 15px;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .stat-item i {
      color: #667eea;
    }

    .current-job,
    .no-job {
      padding: 20px;
    }

    .job-info {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .job-icon {
      font-size: 2rem;
      color: #667eea;
      min-width: 40px;
    }

    .job-info h3 {
      margin: 0 0 8px 0;
      color: #333;
      font-size: 1.2rem;
    }

    .job-info p {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
    }

    .no-job-message {
      text-align: center;
      color: #f44336;
    }

    .no-job-message i {
      font-size: 2rem;
      margin-bottom: 16px;
    }

    .no-job-message h3 {
      margin: 0 0 8px 0;
      color: #f44336;
    }

    .no-job-message p {
      margin: 0;
      color: #666;
      font-size: 0.9rem;
    }

    .job-selection-form {
      padding: 20px;
      background: #f8f9fa;
      border-radius: 12px;
      margin: 15px;
    }

    .add-skill-form {
      background: #f8f9fa;
      border-radius: 12px;
      margin: 15px;
    }

    .form-row {
      display: flex;
      gap: 20px;
      align-items: flex-start;
      margin-bottom: 20px;
    }

    .skill-select {
      flex: 1;
    }

    .level-selector {
      flex: 1;
      padding: 10px;
    }

    .skill-slider {
      width: 100%;
      margin: 10px 0;
    }

    .level-labels {
      display: flex;
      justify-content: space-between;
      font-size: 0.75rem;
      color: #666;
      margin-top: 5px;
    }

    .form-actions {
      display: flex;
      gap: 10px;
    }

    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }

    .skill-item {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 15px;
      border: 1px solid #e9ecef;
    }

    .skill-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }

    .skill-name {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
    }

    .skill-name i {
      color: #667eea;
    }

    .skill-actions {
      display: flex;
      gap: 5px;
    }

    .skill-level {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
    }

    .skill-interest {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
    }

    .level-badge {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
      color: white;
    }

    .interest-badge {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
      color: white;
    }

    .level-1 { background: #6c757d; }
    .level-2 { background: #17a2b8; }
    .level-3 { background: #ffc107; color: #333; }
    .level-4 { background: #fd7e14; }
    .level-5 { background: #dc3545; }

    .interest-1 { background: #6c757d; }
    .interest-2 { background: #17a2b8; }
    .interest-3 { background: #ffc107; color: #333; }
    .interest-4 { background: #28a745; }
    .interest-5 { background: #007bff; }

    .level-name, .interest-name {
      font-size: 0.9rem;
      color: #666;
    }

    .edit-mode {
      margin-top: 15px;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #dee2e6;
    }

    .edit-form {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .edit-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }

    .skill-progress {
      margin-top: 10px;
    }

    .progress-bar {
      width: 100%;
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea, #764ba2);
      transition: width 0.3s ease;
    }

    .no-skills {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    .no-skills i {
      font-size: 3rem;
      margin-bottom: 15px;
      display: block;
    }
  `]
})
export class UserProfileComponent implements OnInit {
  currentUser: User | null = null;
  userSkills: UserSkill[] = [];
  availableSkills: Skill[] = [];
  availableJobs: Job[] = [];
  showAddSkill = false;
  newSkillId: number | null = null;
  newSkillLevel = 1;
  newSkillInterest = 1;
  
  // Job management properties
  showJobSelection = false;
  selectedJobId: number | null = null;
  currentJobName: string | null = null;
  currentJobDescription: string | null = null;
  
  // Edit mode properties
  editingSkill: UserSkill | null = null;
  editLevel = 1;
  editInterest = 1;

  constructor(
    private authService: AuthService,
    private skillService: SkillService,
    private jobService: JobService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadUserSkills();
    this.loadAvailableSkills();
    this.loadAvailableJobs();
    this.loadCurrentJob();
  }

  loadCurrentUser(): void {
    this.currentUser = this.authService.getCurrentUser();
  }

  loadUserSkills(): void {
    this.skillService.getMySkills().subscribe({
      next: (userSkills) => {
        this.userSkills = userSkills || [];
        console.log('User skills loaded:', this.userSkills);
      },
      error: (error: any) => {
        console.error('Error loading user skills:', error);
        this.snackBar.open('Error loading your skills', 'Close', { duration: 5000 });
      }
    });
  }

  loadAvailableSkills(): void {
    this.skillService.getSkills().subscribe({
      next: (skills) => {
        this.availableSkills = skills || [];
        console.log('Available skills loaded:', this.availableSkills);
      },
      error: (error) => {
        console.error('Error loading available skills:', error);
        this.snackBar.open('Error loading available skills', 'Close', { duration: 5000 });
      }
    });
  }

  addUserSkill(): void {
    if (!this.newSkillId) return;

    // Use updateMySkill to add a new skill (backend creates if not exists)
    this.skillService.updateMySkill(this.newSkillId, this.newSkillLevel, this.newSkillInterest).subscribe({
      next: () => {
        this.snackBar.open('Skill added successfully', 'Close', { duration: 3000 });
        this.loadUserSkills();
        this.cancelAddSkill();
      },
      error: (error: any) => {
        console.error('Error adding skill:', error);
        this.snackBar.open('Error adding skill', 'Close', { duration: 5000 });
      }
    });
  }

  editUserSkill(userSkill: UserSkill): void {
    this.editingSkill = userSkill;
    this.editLevel = userSkill.level;
    this.editInterest = userSkill.interest;
  }

  saveEditedSkill(): void {
    if (!this.editingSkill?.skill?.ID) return;

    this.skillService.updateMySkill(this.editingSkill.skill.ID, this.editLevel, this.editInterest).subscribe({
      next: () => {
        this.snackBar.open('Skill updated successfully', 'Close', { duration: 3000 });
        this.loadUserSkills();
        this.cancelEdit();
      },
      error: (error: any) => {
        console.error('Error updating skill:', error);
        this.snackBar.open('Error updating skill', 'Close', { duration: 5000 });
      }
    });
  }

  cancelEdit(): void {
    this.editingSkill = null;
    this.editLevel = 1;
    this.editInterest = 1;
  }

  deleteUserSkill(userSkill: UserSkill): void {
    if (!userSkill.skill?.ID) return;

    if (confirm(`Remove ${userSkill.skill?.name} from your skills?`)) {
      this.skillService.deleteMySkill(userSkill.skill.ID).subscribe({
        next: () => {
          this.snackBar.open('Skill removed successfully', 'Close', { duration: 3000 });
          this.loadUserSkills();
        },
        error: (error: any) => {
          console.error('Error removing skill:', error);
          this.snackBar.open('Error removing skill', 'Close', { duration: 5000 });
        }
      });
    }
  }

  cancelAddSkill(): void {
    this.showAddSkill = false;
    this.newSkillId = null;
    this.newSkillLevel = 1;
    this.newSkillInterest = 1;
  }

  getAverageLevel(): number {
    if (this.userSkills.length === 0) return 0;
    const total = this.userSkills.reduce((sum, skill) => sum + (skill.level || 0), 0);
    return Math.round((total / this.userSkills.length) * 10) / 10;
  }

  getLevelName(level: number): string {
    const levelNames: { [key: number]: string } = {
      1: 'Beginner',
      2: 'Novice',
      3: 'Intermediate',
      4: 'Advanced',
      5: 'Expert'
    };
    return levelNames[level] || 'Unknown';
  }

  getInterestName(interest: number): string {
    const interestNames: { [key: number]: string } = {
      1: 'Low',
      2: 'Limited',
      3: 'Moderate',
      4: 'High',
      5: 'Very High'
    };
    return interestNames[interest] || 'Unknown';
  }

  getSkillIcon(skillName?: string): string {
    if (!skillName) return 'fas fa-code';
    
    const iconMap: { [key: string]: string } = {
      'javascript': 'fab fa-js-square',
      'typescript': 'fas fa-code',
      'python': 'fab fa-python',
      'java': 'fab fa-java',
      'react': 'fab fa-react',
      'angular': 'fab fa-angular',
      'vue': 'fab fa-vuejs',
      'node': 'fab fa-node-js',
      'docker': 'fab fa-docker',
      'kubernetes': 'fas fa-dharmachakra',
      'aws': 'fab fa-aws',
      'git': 'fab fa-git-alt',
      'html': 'fab fa-html5',
      'css': 'fab fa-css3-alt',
      'database': 'fas fa-database',
      'sql': 'fas fa-database'
    };

    const lowercaseName = skillName.toLowerCase();
    for (const [key, icon] of Object.entries(iconMap)) {
      if (lowercaseName.includes(key)) {
        return icon;
      }
    }
    
    return 'fas fa-code';
  }

  loadAvailableJobs(): void {
    this.jobService.getJobs().subscribe({
      next: (response: any) => {
        // Handle both ApiResponse<T> format and direct array
        const jobs = Array.isArray(response) ? response : (response?.data || []);
        this.availableJobs = jobs;
        console.log('Available jobs loaded:', this.availableJobs);
      },
      error: (error) => {
        console.error('Error loading available jobs:', error);
        this.snackBar.open('Failed to load available jobs', 'Close', { duration: 3000 });
      }
    });
  }

  loadCurrentJob(): void {
    if (this.currentUser?.jobId) {
      this.jobService.getJob(this.currentUser.jobId).subscribe({
        next: (job: any) => {
          this.currentJobName = job.name;
          this.currentJobDescription = job.description;
          console.log('Current job loaded:', job);
        },
        error: (error) => {
          console.error('Error loading current job:', error);
          this.currentJobName = 'Unknown Job';
          this.currentJobDescription = 'Unable to load job details';
        }
      });
    }
  }

  updateUserJob(): void {
    if (this.selectedJobId !== undefined) {
      this.jobService.updateMyJob(this.selectedJobId).subscribe({
        next: (response) => {
          this.snackBar.open('Job updated successfully', 'Close', { duration: 3000 });
          
          // Update local user data
          if (this.currentUser) {
            this.currentUser.jobId = this.selectedJobId || undefined;
            
            // Update localStorage
            localStorage.setItem('auth_user', JSON.stringify(this.currentUser));
            
            // Reload current job info
            this.loadCurrentJob();
          }
          
          this.cancelJobSelection();
        },
        error: (error) => {
          console.error('Error updating job:', error);
          this.snackBar.open('Failed to update job', 'Close', { duration: 3000 });
        }
      });
    }
  }

  cancelJobSelection(): void {
    this.showJobSelection = false;
    this.selectedJobId = this.currentUser?.jobId || null;
  }
}
