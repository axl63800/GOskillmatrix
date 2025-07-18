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
import { MatInputModule } from '@angular/material/input';
import { JobService } from '../../core/services/job.service';
import { SkillService } from '../../core/services/skill.service';
import { PermissionService } from '../../core/services/permission.service';
import { Job, Skill, JobSkill } from '../../core/models';

@Component({
  selector: 'app-jobs',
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
    MatFormFieldModule,
    MatInputModule
  ],
  template: `
    <div class="jobs-container">
      <div class="header">
        <div class="header-content">
          <div class="title-section">
            <i class="fas fa-briefcase header-icon"></i>
            <h1>Jobs Management</h1>
          </div>
          <div class="header-actions">
            <button mat-raised-button color="primary" (click)="startCreateJob()" 
                    *ngIf="!showCreateForm && canManageJobs()">
              <i class="fas fa-plus"></i>
              Create Job
            </button>
          </div>
        </div>
        <div class="admin-note" *ngIf="!canManageJobs()">
          <i class="fas fa-info-circle"></i>
          <span>Note: You need ADMIN or SKILL_MANAGER role to create, edit, or delete jobs. Contact your administrator for access.</span>
        </div>
        <div class="admin-note" *ngIf="canManageJobs()">
          <i class="fas fa-info-circle"></i>
          <span>Note: You have permission to manage jobs. Test credentials: test&#64;example.com / password123</span>
        </div>
      </div>

      <!-- Create Job Form -->
      <div class="create-job-section" *ngIf="showCreateForm">
        <mat-card>
          <mat-card-header>
            <mat-card-title>{{ editingJob ? 'Edit Job' : 'Create New Job' }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="form-container">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Job Name</mat-label>
                <input matInput [(ngModel)]="newJob.name" placeholder="Enter job name">
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Job Description</mat-label>
                <textarea matInput [(ngModel)]="newJob.description" placeholder="Enter job description" rows="3"></textarea>
              </mat-form-field>

              <div class="skills-section">
                <h3>Required Skills</h3>
                <div class="skill-form" *ngIf="showAddSkill">
                  <mat-form-field appearance="outline">
                    <mat-label>Select Skill</mat-label>
                    <mat-select [(value)]="newSkillId">
                      <mat-option *ngFor="let skill of availableSkills" [value]="skill.ID">
                        {{ skill.name }}
                      </mat-option>
                    </mat-select>
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Minimum Level</mat-label>
                    <mat-select [(value)]="newSkillLevel">
                      <mat-option [value]="1">1 - Beginner</mat-option>
                      <mat-option [value]="2">2 - Novice</mat-option>
                      <mat-option [value]="3">3 - Intermediate</mat-option>
                      <mat-option [value]="4">4 - Advanced</mat-option>
                      <mat-option [value]="5">5 - Expert</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Seniority</mat-label>
                    <mat-select [(value)]="newSkillSeniority">
                      <mat-option value="Junior">Junior</mat-option>
                      <mat-option value="Mid">Mid</mat-option>
                      <mat-option value="Senior">Senior</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <div class="skill-actions">
                    <button mat-raised-button color="primary" (click)="addSkillToJob()" [disabled]="!newSkillId">
                      <i class="fas fa-plus"></i>
                      Add Skill
                    </button>
                    <button mat-button (click)="cancelAddSkill()">
                      Cancel
                    </button>
                  </div>
                </div>

                <button mat-raised-button color="accent" (click)="showAddSkill = true" *ngIf="!showAddSkill">
                  <i class="fas fa-plus"></i>
                  Add Skill Requirement
                </button>

                <div class="skills-list" *ngIf="newJobSkills.length > 0">
                  <div class="skill-item" *ngFor="let jobSkill of newJobSkills; let i = index">
                    <!-- View Mode -->
                    <div *ngIf="editingSkillIndex !== i" class="skill-info">
                      <span class="skill-name">{{ getSkillName(jobSkill.skillId) }}</span>
                      <span class="skill-level">Level {{ jobSkill.minLevel }}+ ({{ jobSkill.seniority }})</span>
                    </div>
                    <div *ngIf="editingSkillIndex !== i" class="skill-actions">
                      <button mat-icon-button color="primary" (click)="editSkillInJob(i)">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button mat-icon-button color="warn" (click)="removeSkillFromJob(i)">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>

                    <!-- Edit Mode -->
                    <div *ngIf="editingSkillIndex === i" class="skill-edit-form">
                      <mat-form-field appearance="outline">
                        <mat-label>Skill</mat-label>
                        <mat-select [(value)]="jobSkill.skillId">
                          <mat-option *ngFor="let skill of availableSkills" [value]="skill.ID">
                            {{ skill.name }}
                          </mat-option>
                        </mat-select>
                      </mat-form-field>

                      <mat-form-field appearance="outline">
                        <mat-label>Minimum Level</mat-label>
                        <mat-select [(value)]="jobSkill.minLevel">
                          <mat-option [value]="1">1 - Beginner</mat-option>
                          <mat-option [value]="2">2 - Novice</mat-option>
                          <mat-option [value]="3">3 - Intermediate</mat-option>
                          <mat-option [value]="4">4 - Advanced</mat-option>
                          <mat-option [value]="5">5 - Expert</mat-option>
                        </mat-select>
                      </mat-form-field>

                      <mat-form-field appearance="outline">
                        <mat-label>Seniority</mat-label>
                        <mat-select [(value)]="jobSkill.seniority">
                          <mat-option value="Junior">Junior</mat-option>
                          <mat-option value="Mid">Mid</mat-option>
                          <mat-option value="Senior">Senior</mat-option>
                        </mat-select>
                      </mat-form-field>

                      <div class="skill-edit-actions">
                        <button mat-icon-button color="primary" (click)="saveSkillEdit(i)">
                          <i class="fas fa-check"></i>
                        </button>
                        <button mat-icon-button color="warn" (click)="cancelSkillEdit()">
                          <i class="fas fa-times"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-actions">
                <button mat-raised-button color="primary" (click)="editingJob ? updateJob() : createJob()" [disabled]="!newJob.name">
                  <i class="fas fa-save"></i>
                  {{ editingJob ? 'Update Job' : 'Create Job' }}
                </button>
                <button mat-button (click)="cancelCreateJob()">
                  Cancel
                </button>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Jobs List -->
      <div class="jobs-list">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Existing Jobs</mat-card-title>
            <div class="jobs-count-badge">{{ jobs.length }} jobs</div>
          </mat-card-header>
          <mat-card-content>
            <div *ngIf="jobs.length > 0; else noJobs">
              <div class="jobs-grid">
                <div class="job-item" *ngFor="let job of jobs">
                  <div class="job-header">
                    <div class="job-title">
                      <i class="fas fa-briefcase"></i>
                      {{ job.name }}
                    </div>
                    <div class="job-actions" *ngIf="canManageJobs()">
                      <button mat-icon-button color="primary" (click)="editJob(job)">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button mat-icon-button color="warn" (click)="deleteJob(job)">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                  
                  <div class="job-description">
                    {{ job.description || 'No description' }}
                  </div>
                  
                  <div class="job-skills" *ngIf="job.skills && job.skills.length > 0">
                    <h4>Required Skills:</h4>
                    <div class="skill-tags">
                      <span class="skill-tag" *ngFor="let jobSkill of job.skills">
                        {{ jobSkill.skill?.name }} ({{ jobSkill.minLevel }}+)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <ng-template #noJobs>
              <div class="no-jobs">
                <i class="fas fa-briefcase"></i>
                <p>No jobs found</p>
                <small>Create your first job to get started</small>
              </div>
            </ng-template>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .jobs-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
    }

    .header {
      margin-bottom: 30px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 20px;
    }

    .title-section {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .header-icon {
      font-size: 2.5rem;
      color: white;
    }

    h1 {
      margin: 0;
      color: white;
      font-size: 2.5rem;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    }

    .header-actions {
      display: flex;
      gap: 10px;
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

    .create-job-section,
    .jobs-list {
      margin-bottom: 30px;
    }

    .form-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .full-width {
      width: 100%;
    }

    .skills-section {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
    }

    .skills-section h3 {
      margin-top: 0;
      color: #333;
    }

    .skill-form {
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
      align-items: end;
      margin-bottom: 20px;
    }

    .skill-form mat-form-field {
      min-width: 200px;
    }

    .skill-actions {
      display: flex;
      gap: 10px;
    }

    .skills-list {
      margin-top: 20px;
    }

    .skill-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      background: white;
      border-radius: 8px;
      margin-bottom: 10px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .skill-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }

    .skill-actions {
      display: flex;
      gap: 5px;
    }

    .skill-edit-form {
      display: flex;
      flex-wrap: wrap;
      gap: 15px;
      align-items: center;
      width: 100%;
    }

    .skill-edit-form mat-form-field {
      min-width: 150px;
      flex: 1;
    }

    .skill-edit-actions {
      display: flex;
      gap: 5px;
    }

    .skill-name {
      font-weight: 500;
      color: #333;
    }

    .skill-level {
      font-size: 0.9rem;
      color: #666;
    }

    .form-actions {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
      margin-top: 20px;
    }

    .jobs-count-badge {
      background: #667eea;
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .jobs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }

    .job-item {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .job-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(0,0,0,0.15);
    }

    .job-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }

    .job-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.2rem;
      font-weight: 500;
      color: #333;
    }

    .job-title i {
      color: #667eea;
    }

    .job-actions {
      display: flex;
      gap: 5px;
    }

    .job-description {
      color: #666;
      margin-bottom: 15px;
      line-height: 1.5;
    }

    .job-skills h4 {
      margin: 0 0 10px 0;
      color: #333;
      font-size: 1rem;
    }

    .skill-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .skill-tag {
      background: #e3f2fd;
      color: #1976d2;
      padding: 4px 12px;
      border-radius: 16px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .no-jobs {
      text-align: center;
      padding: 50px 20px;
      color: #666;
    }

    .no-jobs i {
      font-size: 3rem;
      color: #ccc;
      margin-bottom: 20px;
    }

    .no-jobs p {
      font-size: 1.2rem;
      margin: 0 0 8px 0;
    }

    .no-jobs small {
      color: #999;
    }
  `]
})
export class JobsComponent implements OnInit {
  jobs: Job[] = [];
  availableSkills: Skill[] = [];
  showCreateForm = false;
  showAddSkill = false;
  editingJob: Job | null = null;
  editingSkillIndex: number | null = null;
  originalSkillBeforeEdit: {skillId: number, minLevel: number, seniority: string} | null = null;
  
  newJob = {
    name: '',
    description: ''
  };
  
  newJobSkills: Array<{skillId: number, minLevel: number, seniority: string}> = [];
  newSkillId: number | null = null;
  newSkillLevel = 1;
  newSkillSeniority = 'Junior';

  constructor(
    private jobService: JobService,
    private skillService: SkillService,
    private permissionService: PermissionService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadJobs();
    this.loadAvailableSkills();
  }

  startCreateJob(): void {
    this.editingJob = null;
    this.showCreateForm = true;
    this.newJob = { name: '', description: '' };
    this.newJobSkills = [];
  }

  loadJobs(): void {
    this.jobService.getJobs().subscribe({
      next: (response: any) => {
        const jobs = Array.isArray(response) ? response : (response?.data || []);
        this.jobs = jobs;
        console.log('Jobs loaded:', this.jobs);
      },
      error: (error) => {
        console.error('Error loading jobs:', error);
        this.snackBar.open('Failed to load jobs', 'Close', { duration: 3000 });
      }
    });
  }

  loadAvailableSkills(): void {
    this.skillService.getSkills().subscribe({
      next: (skills: Skill[]) => {
        this.availableSkills = skills || [];
        console.log('Available skills loaded:', this.availableSkills);
      },
      error: (error) => {
        console.error('Error loading available skills:', error);
        this.snackBar.open('Failed to load available skills', 'Close', { duration: 3000 });
      }
    });
  }

  addSkillToJob(): void {
    if (this.newSkillId) {
      const existingSkill = this.newJobSkills.find(s => s.skillId === this.newSkillId);
      if (existingSkill) {
        this.snackBar.open('Skill already added to this job', 'Close', { duration: 3000 });
        return;
      }

      this.newJobSkills.push({
        skillId: this.newSkillId,
        minLevel: this.newSkillLevel,
        seniority: this.newSkillSeniority
      });

      this.cancelAddSkill();
    }
  }

  removeSkillFromJob(index: number): void {
    this.newJobSkills.splice(index, 1);
  }

  cancelAddSkill(): void {
    this.showAddSkill = false;
    this.newSkillId = null;
    this.newSkillLevel = 1;
    this.newSkillSeniority = 'Junior';
  }

  getSkillName(skillId: number): string {
    const skill = this.availableSkills.find(s => s.ID === skillId);
    return skill ? skill.name : 'Unknown Skill';
  }

  createJob(): void {
    if (!this.newJob.name.trim()) {
      this.snackBar.open('Job name is required', 'Close', { duration: 3000 });
      return;
    }

    const jobData = {
      name: this.newJob.name,
      description: this.newJob.description,
      skills: this.newJobSkills.map(skill => ({
        skillId: skill.skillId,
        minLevel: skill.minLevel,
        seniority: skill.seniority
      }))
    };

    this.jobService.createJob(jobData).subscribe({
      next: (createdJob) => {
        this.snackBar.open('Job created successfully', 'Close', { duration: 3000 });
        this.loadJobs();
        this.cancelCreateJob();
      },
      error: (error) => {
        console.error('Error creating job:', error);
        
        let errorMessage = 'Failed to create job';
        if (error.status === 403) {
          errorMessage = 'Access denied. You need ADMIN or SKILL_MANAGER role to create jobs. Please log in with appropriate credentials.';
        } else if (error.status === 401) {
          errorMessage = 'Authentication required. Please log in again.';
        } else if (error.error?.error) {
          errorMessage = `Failed to create job: ${error.error.error}`;
        }
        
        this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
      }
    });
  }

  editJob(job: Job): void {
    this.editingJob = job;
    this.showCreateForm = true;
    this.newJob = {
      name: job.name,
      description: job.description || ''
    };
    
    // Load existing skills for this job
    this.newJobSkills = job.skills?.map(skill => ({
      skillId: skill.skillId,
      minLevel: skill.minLevel,
      seniority: skill.seniority
    })) || [];
    
    console.log('Editing job:', job);
  }

  updateJob(): void {
    if (!this.editingJob || !this.newJob.name.trim()) {
      this.snackBar.open('Job name is required', 'Close', { duration: 3000 });
      return;
    }

    const jobData = {
      name: this.newJob.name,
      description: this.newJob.description,
      skills: this.newJobSkills.map(skill => ({
        skillId: skill.skillId,
        minLevel: skill.minLevel,
        seniority: skill.seniority
      }))
    };

    console.log('Updating job with data:', jobData);

    this.jobService.updateJob(this.editingJob.ID, jobData).subscribe({
      next: (updatedJob) => {
        console.log('Job updated successfully:', updatedJob);
        this.snackBar.open('Job updated successfully', 'Close', { duration: 3000 });
        this.loadJobs();
        this.cancelCreateJob();
      },
      error: (error) => {
        console.error('Error updating job:', error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        console.error('Error details:', error.error);
        
        let errorMessage = 'Failed to update job';
        if (error.status === 403) {
          errorMessage = 'Access denied. You need ADMIN or SKILL_MANAGER role to update jobs. Please log in with appropriate credentials.';
        } else if (error.status === 401) {
          errorMessage = 'Authentication required. Please log in again.';
        } else if (error.error?.error) {
          errorMessage = `Failed to update job: ${error.error.error}`;
        }
        
        this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
      }
    });
  }

  deleteJob(job: Job): void {
    if (confirm(`Are you sure you want to delete "${job.name}"?`)) {
      this.jobService.deleteJob(job.ID).subscribe({
        next: () => {
          this.snackBar.open('Job deleted successfully', 'Close', { duration: 3000 });
          this.loadJobs();
        },
        error: (error) => {
          console.error('Error deleting job:', error);
          
          let errorMessage = 'Failed to delete job';
          if (error.status === 403) {
            errorMessage = 'Access denied. You need ADMIN or SKILL_MANAGER role to delete jobs. Please log in with appropriate credentials.';
          } else if (error.status === 401) {
            errorMessage = 'Authentication required. Please log in again.';
          } else if (error.error?.error) {
            errorMessage = `Failed to delete job: ${error.error.error}`;
          }
          
          this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
        }
      });
    }
  }

  cancelCreateJob(): void {
    this.showCreateForm = false;
    this.editingJob = null;
    this.newJob = { name: '', description: '' };
    this.newJobSkills = [];
    this.editingSkillIndex = null;
    this.cancelAddSkill();
  }

  editSkillInJob(index: number): void {
    this.editingSkillIndex = index;
    // Save original values for potential cancellation
    this.originalSkillBeforeEdit = {
      skillId: this.newJobSkills[index].skillId,
      minLevel: this.newJobSkills[index].minLevel,
      seniority: this.newJobSkills[index].seniority
    };
  }

  saveSkillEdit(index: number): void {
    // Validation - ensure skill doesn't already exist (except for the current one)
    const skillId = this.newJobSkills[index].skillId;
    const existingIndex = this.newJobSkills.findIndex((skill, i) => 
      skill.skillId === skillId && i !== index
    );
    
    if (existingIndex !== -1) {
      this.snackBar.open('This skill is already added to the job', 'Close', { duration: 3000 });
      return;
    }

    this.editingSkillIndex = null;
    this.originalSkillBeforeEdit = null;
    this.snackBar.open('Skill updated', 'Close', { duration: 2000 });
  }

  cancelSkillEdit(): void {
    if (this.editingSkillIndex !== null && this.originalSkillBeforeEdit) {
      // Restore original values
      this.newJobSkills[this.editingSkillIndex].skillId = this.originalSkillBeforeEdit.skillId;
      this.newJobSkills[this.editingSkillIndex].minLevel = this.originalSkillBeforeEdit.minLevel;
      this.newJobSkills[this.editingSkillIndex].seniority = this.originalSkillBeforeEdit.seniority;
    }
    this.editingSkillIndex = null;
    this.originalSkillBeforeEdit = null;
  }

  canManageJobs(): boolean {
    return this.permissionService.canManageJobs();
  }
}
