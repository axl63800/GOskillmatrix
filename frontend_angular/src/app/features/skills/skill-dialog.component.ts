import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SkillService } from '../../core/services/skill.service';
import { Skill } from '../../core/models';

@Component({
  selector: 'app-skill-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit Skill' : 'Create Skill' }}</h2>
    
    <mat-dialog-content>
      <form [formGroup]="skillForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Skill Name</mat-label>
          <input matInput formControlName="name" required>
          <mat-error *ngIf="skillForm.get('name')?.hasError('required')">
            Skill name is required
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="3"></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button 
        mat-raised-button 
        color="primary" 
        (click)="onSave()"
        [disabled]="skillForm.invalid || isLoading">
        {{ isLoading ? 'Saving...' : 'Save' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    
    mat-dialog-content {
      min-width: 400px;
    }
  `]
})
export class SkillDialogComponent {
  skillForm: FormGroup;
  isEdit: boolean;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private skillService: SkillService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<SkillDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Skill
  ) {
    this.isEdit = !!data;
    
    this.skillForm = this.fb.group({
      name: [data?.name || '', Validators.required],
      description: [data?.description || '']
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.skillForm.valid) {
      this.isLoading = true;
      const skillData = this.skillForm.value;

      const operation = this.isEdit
        ? this.skillService.updateSkill(this.data.ID, skillData)
        : this.skillService.createSkill(skillData);

      operation.subscribe({
        next: () => {
          this.isLoading = false;
          this.snackBar.open(
            `Skill ${this.isEdit ? 'updated' : 'created'} successfully`,
            'Close',
            { duration: 3000 }
          );
          this.dialogRef.close(true);
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error saving skill:', error);
          this.snackBar.open('Error saving skill', 'Close', { duration: 5000 });
        }
      });
    }
  }
}
