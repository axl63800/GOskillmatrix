import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { TeamService, TeamSkillInput } from '../../core/services/team.service';
import { SkillService } from '../../core/services/skill.service';
import { AuthService } from '../../core/services/auth.service';
import { Team, User, Skill } from '../../core/models';

@Component({
  selector: 'app-team-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTabsModule,
    MatSelectModule,
    MatIconModule,
    MatChipsModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit Team' : 'Create Team' }}</h2>
    
    <mat-dialog-content>
      <mat-tab-group>
        <!-- Basic Information Tab -->
        <mat-tab label="Basic Info">
          <div class="tab-content">
            <form [formGroup]="teamForm">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Team Name</mat-label>
                <input matInput formControlName="name" required>
                <mat-error *ngIf="teamForm.get('name')?.hasError('required')">
                  Team name is required
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Team Manager</mat-label>
                <mat-select formControlName="managerId" required>
                  <mat-option *ngFor="let user of availableUsers" [value]="user.ID">
                    {{ user.name }} ({{ user.email }})
                  </mat-option>
                </mat-select>
                <mat-error *ngIf="teamForm.get('managerId')?.hasError('required')">
                  Team manager is required
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" rows="3"></textarea>
              </mat-form-field>
            </form>
          </div>
        </mat-tab>

        <!-- Members Tab -->
        <mat-tab label="Members ({{ selectedMembers.length }})">
          <div class="tab-content">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Add Members</mat-label>
              <mat-select multiple [(value)]="selectedMembers" (selectionChange)="onMembersChange()">
                <mat-option *ngFor="let user of availableUsers" [value]="user.ID">
                  {{ user.name }} ({{ user.email }})
                </mat-option>
              </mat-select>
            </mat-form-field>

            <!-- Selected Members Display -->
            <div class="selected-items" *ngIf="selectedMembers.length > 0">
              <h4>Selected Members:</h4>
              <mat-chip-set>
                <mat-chip *ngFor="let memberId of selectedMembers" 
                         (removed)="removeMember(memberId)"
                         removable>
                  {{ getUserName(memberId) }}
                  <mat-icon matChipRemove>cancel</mat-icon>
                </mat-chip>
              </mat-chip-set>
            </div>
          </div>
        </mat-tab>

        <!-- Required Skills Tab -->
        <mat-tab label="Skills ({{ selectedSkills.length }})">
          <div class="tab-content">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Add Skill Requirement</mat-label>
              <mat-select [(value)]="newSkillId" (selectionChange)="onSkillSelect()">
                <mat-option value="">-- Select a skill --</mat-option>
                <mat-option *ngFor="let skill of availableSkills" [value]="skill.ID">
                  {{ skill.name }}
                </mat-option>
                <mat-option value="" disabled *ngIf="availableSkills.length === 0">
                  No skills available
                </mat-option>
              </mat-select>
            </mat-form-field>

            <!-- Debug info -->
            <div *ngIf="availableSkills.length === 0" style="color: orange; margin: 10px 0;">
              ⚠️ No skills loaded yet. Available skills: {{ availableSkills.length }}
            </div>

            <!-- Selected Skills Display -->
            <div class="selected-items" *ngIf="selectedSkills.length > 0">
              <h4>Required Skills:</h4>
              <div class="skill-requirements">
                <div *ngFor="let skill of selectedSkills; let i = index" class="skill-requirement">
                  <div class="skill-info">
                    <strong>{{ getSkillName(skill.skillId) }}</strong>
                  </div>
                  <div class="skill-controls">
                    <mat-form-field appearance="outline" class="level-field">
                      <mat-label>Level</mat-label>
                      <mat-select [(value)]="skill.requiredLevel">
                        <mat-option [value]="1">Beginner (1)</mat-option>
                        <mat-option [value]="2">Novice (2)</mat-option>
                        <mat-option [value]="3">Intermediate (3)</mat-option>
                        <mat-option [value]="4">Advanced (4)</mat-option>
                        <mat-option [value]="5">Expert (5)</mat-option>
                      </mat-select>
                    </mat-form-field>
                    <mat-form-field appearance="outline" class="count-field">
                      <mat-label>Count</mat-label>
                      <input matInput type="number" [(ngModel)]="skill.requiredCount" min="1" max="10">
                    </mat-form-field>
                    <button mat-icon-button color="warn" (click)="removeSkill(i)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button 
        mat-raised-button 
        color="primary" 
        (click)="onSave()"
        [disabled]="teamForm.invalid || isLoading">
        {{ isLoading ? 'Saving...' : 'Save' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .tab-content {
      padding: 20px 0;
      min-height: 300px;
    }

    .selected-items {
      margin-top: 16px;
    }

    .selected-items h4 {
      margin-bottom: 8px;
      color: #666;
    }

    .skill-requirements {
      margin-top: 8px;
    }

    .skill-requirement {
      display: flex;
      align-items: center;
      padding: 8px 12px;
      margin-bottom: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      background-color: #f9f9f9;
    }

    .skill-info {
      flex: 1;
    }

    .skill-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .level-field {
      width: 120px;
    }

    .count-field {
      width: 80px;
    }

    mat-chip-set {
      margin-top: 8px;
    }

    mat-dialog-content {
      min-width: 500px;
      max-width: 700px;
    }
  `]
})
export class TeamDialogComponent implements OnInit {
  teamForm!: FormGroup;
  isEdit = false;
  isLoading = false;
  
  // Available data for selections
  availableUsers: User[] = [];
  availableSkills: Skill[] = [];
  
  // Selected items
  selectedMembers: number[] = [];
  selectedSkills: TeamSkillInput[] = [];
  newSkillId: number | string = '';

  constructor(
    private fb: FormBuilder,
    private teamService: TeamService,
    private skillService: SkillService,
    private authService: AuthService,
    private dialogRef: MatDialogRef<TeamDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Team | null
  ) {}

  ngOnInit(): void {
    this.isEdit = !!this.data;
    this.initializeForm();
    this.loadAvailableData();
    
    // Note: populateFormWithData() is now called after users are loaded
  }

  private initializeForm(): void {
    this.teamForm = this.fb.group({
      name: [this.data?.name || '', Validators.required],
      managerId: [null, Validators.required],
      description: [this.data?.description || '']
    });
  }

  private loadAvailableData(): void {
    let usersLoaded = false;
    let skillsLoaded = false;

    const checkIfReadyToLoadTeamData = () => {
      if (usersLoaded && skillsLoaded && this.isEdit && this.data) {
        this.populateFormWithData();
        this.loadTeamDetailedData();
      }
    };

    // Load all users
    this.authService.getAllUsers().subscribe({
      next: (users: User[]) => {
        this.availableUsers = users;
        usersLoaded = true;
        checkIfReadyToLoadTeamData();
      },
      error: (error: any) => {
        console.error('Error loading users:', error);
      }
    });

    // Load all skills
    this.skillService.getSkills().subscribe({
      next: (skills: Skill[]) => {
        console.log('Skills API response:', skills);
        this.availableSkills = skills || [];
        console.log('Available skills after assignment:', this.availableSkills);
        skillsLoaded = true;
        checkIfReadyToLoadTeamData();
      },
      error: (error: any) => {
        console.error('Error loading skills:', error);
        this.availableSkills = [];
        skillsLoaded = true; // Allow other processes to continue even if skills fail
        checkIfReadyToLoadTeamData();
      }
    });
  }

  private populateFormWithData(): void {
    if (!this.data) return;

    console.log('Populating form with team data:', this.data);

    // Populate form fields
    this.teamForm.patchValue({
      name: this.data.name,
      managerId: this.data.managerId || this.data.manager?.ID,
      description: this.data.description
    });

    // Populate members
    if (this.data.members && this.data.members.length > 0) {
      this.selectedMembers = this.data.members.map((member: User) => member.ID);
      console.log('Loaded team members:', this.selectedMembers);
    }

    // Note: Team skills are not currently included in the Team model from backend
    // We'll load them separately if needed
  }

  private loadTeamDetailedData(): void {
    if (!this.data?.ID) return;

    // Load team members if not already included
    if (!this.data.members || this.data.members.length === 0) {
      this.teamService.getTeam(this.data.ID).subscribe({
        next: (response) => {
          if (response.data?.members) {
            this.selectedMembers = response.data.members.map((member: User) => member.ID);
          }
        },
        error: (error) => {
          console.error('Error loading team details:', error);
        }
      });
    }

    // Load team skills
    this.teamService.getTeamSkills(this.data.ID).subscribe({
      next: (response) => {
        console.log('Team skills response:', response);
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          this.selectedSkills = response.data.map((teamSkill: any) => ({
            skillId: teamSkill.skillId || teamSkill.SkillID,
            requiredLevel: teamSkill.requiredLevel || teamSkill.RequiredLevel || 3,
            requiredCount: teamSkill.requiredCount || teamSkill.RequiredCount || 1
          }));
          console.log('Loaded team skills:', this.selectedSkills);
        } else {
          console.log('No team skills found or empty response');
          this.selectedSkills = [];
        }
      },
      error: (error) => {
        console.error('Error loading team skills:', error);
        this.selectedSkills = []; // Initialize to empty array on error
      }
    });
  }

  onMembersChange(): void {
    // This method is called when members selection changes
    // The selectedMembers array is automatically updated by the mat-select
  }

  removeMember(memberId: number): void {
    this.selectedMembers = this.selectedMembers.filter(id => id !== memberId);
  }

  onSkillSelect(): void {
    console.log('onSkillSelect called with newSkillId:', this.newSkillId);
    console.log('Available skills at time of selection:', this.availableSkills);
    
    if (this.newSkillId && this.newSkillId !== '') {
      const skillId = Number(this.newSkillId);
      console.log('Converted skillId:', skillId);
      
      // Check if skill is already added
      const existingSkill = this.selectedSkills.find(s => s.skillId === skillId);
      if (!existingSkill) {
        this.selectedSkills.push({
          skillId: skillId,
          requiredLevel: 3, // Default to intermediate
          requiredCount: 1  // Default to 1 person
        });
      }
      
      // Reset the selector
      this.newSkillId = '';
    }
  }

  removeSkill(index: number): void {
    this.selectedSkills.splice(index, 1);
  }

  getUserName(userId: number): string {
    const user = this.availableUsers.find(u => u.ID === userId);
    return user ? user.name : 'Unknown User';
  }

  getSkillName(skillId: number): string {
    console.log('getSkillName called with skillId:', skillId, 'type:', typeof skillId);
    console.log('Available skills:', this.availableSkills);
    
    if (!this.availableSkills || this.availableSkills.length === 0) {
      console.log('No available skills loaded yet');
      return 'Loading...';
    }
    
    // Ensure skillId is a number
    const numericSkillId = Number(skillId);
    
    // Skills use uppercase ID property to match backend response
    const skill = this.availableSkills.find(s => s.ID === numericSkillId);
    console.log('Found skill:', skill, 'for skillId:', numericSkillId);
    
    if (skill) {
      return skill.name;
    } else {
      console.log('Skill not found for ID:', numericSkillId);
      return `Unknown Skill (ID: ${numericSkillId})`;
    }
  }

  onSave(): void {
    if (this.teamForm.valid) {
      this.isLoading = true;
      
      const teamData = {
        name: this.teamForm.value.name,
        managerId: this.teamForm.value.managerId,
        description: this.teamForm.value.description,
        skills: this.selectedSkills.map(skill => ({
          skillId: skill.skillId,
          requiredLevel: skill.requiredLevel,
          requiredCount: skill.requiredCount
        })),
        memberIds: this.selectedMembers
      };

      console.log('Sending team data:', teamData);

      const request = this.isEdit 
        ? this.teamService.updateTeam(this.data!.ID, teamData)
        : this.teamService.createTeam(teamData);

      request.subscribe({
        next: (result) => {
          console.log('Team saved successfully:', result);
          this.isLoading = false;
          this.dialogRef.close(result);
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error saving team:', error);
          // You might want to show an error message to the user here
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
