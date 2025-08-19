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
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss']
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
      next: (result) => {
        if (Array.isArray(result)) {
          this.availableSkills = result;
        } else {
          this.availableSkills = result.data || [];
        }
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
