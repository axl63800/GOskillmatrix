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
  templateUrl: './jobs.component.html',
  styleUrls: ['./jobs.component.scss']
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
