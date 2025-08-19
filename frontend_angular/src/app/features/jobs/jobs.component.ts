import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { JobService } from '../../core/services/job.service';
import { SkillService } from '../../core/services/skill.service';
import { PermissionService } from '../../core/services/permission.service';
import { Job, Skill, JobSkill } from '../../core/models';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './jobs.component.html',
  styleUrls: ['./jobs.component.scss']
})
export class JobsComponent implements OnInit {
  jobs: Job[] = [];
  filteredJobs: Job[] = [];
  availableSkills: Skill[] = [];
  showCreateForm = false;
  showAddSkill = false;
  editingJob: Job | null = null;
  editingSkillIndex: number | null = null;
  originalSkillBeforeEdit: {skillId: number, minLevel: number, seniority: string} | null = null;
  
  // Filter properties
  searchTerm: string = '';
  selectedDepartment: string = '';
  sortBy: string = 'name';
  jobDepartments: string[] = [];
  
  newJob = {
    name: '',
    description: ''
  };
  
  newJobSkills: Array<{
    skillId: number, 
    minLevel: number, 
    seniority: string,
    isExisting?: boolean,
    existingId?: number
  }> = [];
  newSkillId: string | null = null;
  newSkillLevel = 1;
  newSkillSeniority = 'Junior';

  constructor(
    private jobService: JobService,
    private skillService: SkillService,
    private permissionService: PermissionService
  ) {}

  ngOnInit(): void {
    this.loadJobs();
    this.loadAvailableSkills();
  }

  loadJobs(): void {
    this.jobService.getJobs().subscribe({
      next: (response: any) => {
        const jobs = Array.isArray(response) ? response : (response?.data || []);
        this.jobs = jobs;
        this.extractDepartments();
        this.applyFilters();
        console.log('Jobs loaded:', this.jobs);
      },
      error: (error) => {
        console.error('Error loading jobs:', error);
        alert('Error loading jobs');
      }
    });
  }

  extractDepartments(): void {
    // Extract unique departments from job names or create basic departments
    const departments = new Set<string>();
    
    this.jobs.forEach(job => {
      const department = this.getJobDepartment(job);
      departments.add(department);
    });
    
    this.jobDepartments = Array.from(departments).sort();
  }

  applyFilters(): void {
    let filtered = [...this.jobs];

    // Apply search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(job => 
        job.name.toLowerCase().includes(term) || 
        (job.description && job.description.toLowerCase().includes(term))
      );
    }

    // Apply department filter
    if (this.selectedDepartment) {
      filtered = filtered.filter(job => {
        return this.getJobDepartment(job) === this.selectedDepartment;
      });
    }

    // Apply sorting
    switch (this.sortBy) {
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'date':
        filtered.sort((a, b) => new Date(b.CreatedAt || 0).getTime() - new Date(a.CreatedAt || 0).getTime());
        break;
      case 'date-desc':
        filtered.sort((a, b) => new Date(a.CreatedAt || 0).getTime() - new Date(b.CreatedAt || 0).getTime());
        break;
    }

    this.filteredJobs = filtered;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedDepartment = '';
    this.sortBy = 'name';
    this.applyFilters();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.applyFilters();
  }

  clearDepartment(): void {
    this.selectedDepartment = '';
    this.applyFilters();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchTerm || this.selectedDepartment);
  }

  getJobDepartment(job: Job): string {
    const name = job.name.toLowerCase();
    const desc = job.description?.toLowerCase() || '';
    
    if (name.includes('developer') || name.includes('engineer') || name.includes('programmer') ||
        desc.includes('programming') || desc.includes('development') || name.includes('tech')) {
      return 'Engineering';
    } else if (name.includes('designer') || name.includes('ui') || name.includes('ux') ||
               desc.includes('design') || desc.includes('creative')) {
      return 'Design';
    } else if (name.includes('manager') || name.includes('director') || name.includes('lead') ||
               desc.includes('management') || desc.includes('leadership')) {
      return 'Management';
    } else if (name.includes('sales') || name.includes('account') ||
               desc.includes('sales') || desc.includes('business development')) {
      return 'Sales';
    } else if (name.includes('marketing') || name.includes('communication') ||
               desc.includes('marketing') || desc.includes('promotion')) {
      return 'Marketing';
    } else {
      return 'Operations';
    }
  }

  getJobDepartmentClass(job: Job): string {
    return this.getJobDepartment(job).toLowerCase();
  }

  getJobHeaderClass(job: Job): string {
    return `header-${this.getJobDepartment(job).toLowerCase()}`;
  }

  getJobIcon(jobName: string): string {
    const iconMap: { [key: string]: string } = {
      'developer': 'fas fa-code',
      'engineer': 'fas fa-cogs',
      'designer': 'fas fa-paint-brush',
      'manager': 'fas fa-users',
      'director': 'fas fa-user-tie',
      'sales': 'fas fa-handshake',
      'marketing': 'fas fa-bullhorn',
      'analyst': 'fas fa-chart-bar',
      'consultant': 'fas fa-lightbulb',
      'coordinator': 'fas fa-tasks'
    };

    const lowercaseName = jobName.toLowerCase();
    for (const [key, icon] of Object.entries(iconMap)) {
      if (lowercaseName.includes(key)) {
        return icon;
      }
    }
    
    return 'fas fa-briefcase';
  }

  getJobPriority(jobName: string): number {
    const priorityMap: { [key: string]: number } = {
      'senior': 90,
      'lead': 85,
      'principal': 95,
      'director': 95,
      'manager': 80,
      'developer': 70,
      'junior': 50,
      'intern': 30
    };

    const lowercaseName = jobName.toLowerCase();
    for (const [key, priority] of Object.entries(priorityMap)) {
      if (lowercaseName.includes(key)) {
        return priority;
      }
    }
    
    return 65; // Default priority
  }

  startCreateJob(): void {
    this.editingJob = null;
    this.showCreateForm = true;
    this.newJob = { name: '', description: '' };
    this.newJobSkills = [];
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
        alert('Failed to load available skills');
      }
    });
  }

  addSkillToJob(): void {
    if (this.newSkillId) {
      const skillId = Number(this.newSkillId);
      const existingSkill = this.newJobSkills.find(s => s.skillId === skillId);
      if (existingSkill) {
        alert('Skill already added to this job');
        return;
      }

      this.newJobSkills.push({
        skillId: skillId,
        minLevel: this.newSkillLevel,
        seniority: this.newSkillSeniority
      });

      // Reset form
      this.newSkillId = null;
      this.newSkillLevel = 1;
      this.newSkillSeniority = 'Junior';
      this.showAddSkill = false;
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

  createJob(): void {
    if (this.newJob.name && this.newJob.name.trim()) {
      const jobData = {
        ...this.newJob,
        skills: this.newJobSkills
      };

      this.jobService.createJob(jobData as Job).subscribe({
        next: () => {
          alert('Job created successfully');
          this.showCreateForm = false;
          this.newJob = { name: '', description: '' };
          this.newJobSkills = [];
          this.showAddSkill = false;
          this.loadJobs();
        },
        error: (error) => {
          console.error('Error creating job:', error);
          alert('Error creating job');
        }
      });
    }
  }

  editJob(job: Job): void {
    this.editingJob = { ...job };
    this.showCreateForm = true;
    // Copy job data to newJob for editing
    this.newJob = {
      name: job.name,
      description: job.description
    };
    // Copy existing skills to newJobSkills for unified management
    this.newJobSkills = job.skills ? job.skills.map(jobSkill => ({
      skillId: jobSkill.skill?.ID || jobSkill.skillId,
      minLevel: jobSkill.minLevel,
      seniority: jobSkill.seniority,
      isExisting: true,
      existingId: jobSkill.ID
    })) : [];
  }

  cancelEdit(): void {
    this.editingJob = null;
    this.showCreateForm = false;
    this.newJob = { name: '', description: '' };
    this.newJobSkills = [];
    this.showAddSkill = false;
    this.editingSkillIndex = null;
  }

  saveJob(): void {
    if (this.editingJob) {
      // Prepare the job data with updated information from the form
      const jobData = {
        ...this.editingJob,
        name: this.newJob.name,
        description: this.newJob.description,
        newSkills: this.newJobSkills
      };

      this.jobService.updateJob(this.editingJob.ID, jobData).subscribe({
        next: () => {
          alert('Job updated successfully');
          this.editingJob = null;
          this.showCreateForm = false;
          this.newJob = { name: '', description: '' };
          this.newJobSkills = [];
          this.showAddSkill = false;
          this.loadJobs();
        },
        error: (error) => {
          console.error('Error updating job:', error);
          alert('Error updating job');
        }
      });
    }
  }

  removeExistingSkillFromJob(jobSkillId: number): void {
    if (confirm('Are you sure you want to remove this skill requirement?')) {
      if (this.editingJob && this.editingJob.skills) {
        this.editingJob.skills = this.editingJob.skills.filter(skill => skill.ID !== jobSkillId);
      }
    }
  }

  updateJob(): void {
    this.saveJob();
  }

  cancelCreateJob(): void {
    this.showCreateForm = false;
    this.editingJob = null;
    this.newJob = { name: '', description: '' };
    this.newJobSkills = [];
  }

  deleteJob(job: Job): void {
    if (confirm(`Are you sure you want to delete job "${job.name}"?`)) {
      this.jobService.deleteJob(job.ID).subscribe({
        next: () => {
          alert('Job deleted successfully');
          this.loadJobs();
        },
        error: (error) => {
          console.error('Error deleting job:', error);
          alert('Error deleting job');
        }
      });
    }
  }

  getSkillName(skillId: number): string {
    const skill = this.availableSkills.find(s => s.ID === skillId);
    return skill ? skill.name : 'Unknown Skill';
  }

  editJobSkill(index: number): void {
    this.editingSkillIndex = index;
    const skill = this.newJobSkills[index];
    this.originalSkillBeforeEdit = { ...skill };
  }

  saveJobSkillEdit(): void {
    this.editingSkillIndex = null;
    this.originalSkillBeforeEdit = null;
  }

  cancelJobSkillEdit(): void {
    if (this.editingSkillIndex !== null && this.originalSkillBeforeEdit) {
      this.newJobSkills[this.editingSkillIndex] = { ...this.originalSkillBeforeEdit };
    }
    this.editingSkillIndex = null;
    this.originalSkillBeforeEdit = null;
  }

  canManageJobs(): boolean {
    return this.permissionService.canManageJobs();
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
