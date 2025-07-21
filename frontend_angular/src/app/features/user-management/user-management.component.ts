import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/index';
import { PermissionService } from '../../core/services/permission.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatChipsModule
  ],
  template: `
    <div class="user-management-container">
      <div class="header">
        <div class="header-content">
          <div class="title-section">
            <i class="fas fa-users-cog header-icon"></i>
            <h1>User Management</h1>
          </div>
          <div class="header-actions">
            <button mat-raised-button color="primary" (click)="showPromoteForm = !showPromoteForm">
              <i class="fas fa-user-plus"></i>
              Promote User
            </button>
          </div>
        </div>
      </div>

      <!-- Promote User Form -->
      <div class="promote-section" *ngIf="showPromoteForm">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Promote User to Admin</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="promote-form">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>User Email</mat-label>
                <input matInput [(ngModel)]="promoteEmail" placeholder="Enter user email">
              </mat-form-field>
              <div class="form-actions">
                <button mat-raised-button color="primary" (click)="promoteUser()" [disabled]="!promoteEmail">
                  <i class="fas fa-arrow-up"></i>
                  Promote to Admin
                </button>
                <button mat-button (click)="cancelPromote()">
                  Cancel
                </button>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Users List -->
      <div class="users-list">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Users & Permissions</mat-card-title>
            <div class="users-count-badge">{{ users.length }} users</div>
          </mat-card-header>
          <mat-card-content>
            <div *ngIf="users.length > 0; else noUsers">
              <div class="users-table-container">
                <table mat-table [dataSource]="users" class="users-table">
                  
                  <!-- Name Column -->
                  <ng-container matColumnDef="name">
                    <th mat-header-cell *matHeaderCellDef>Name</th>
                    <td mat-cell *matCellDef="let user">
                      <div class="user-info">
                        <i class="fas fa-user user-icon"></i>
                        <span>{{ user.name }}</span>
                      </div>
                    </td>
                  </ng-container>

                  <!-- Email Column -->
                  <ng-container matColumnDef="email">
                    <th mat-header-cell *matHeaderCellDef>Email</th>
                    <td mat-cell *matCellDef="let user">{{ user.email }}</td>
                  </ng-container>

                  <!-- Role Column -->
                  <ng-container matColumnDef="role">
                    <th mat-header-cell *matHeaderCellDef>Role</th>
                    <td mat-cell *matCellDef="let user">
                      <div class="role-section">
                        <mat-chip-listbox *ngIf="editingUserId !== user.ID">
                          <mat-chip *ngFor="let role of (user.roles || [])" [class]="getRoleClass(role)">
                            {{ getRoleLabel(role) }}
                          </mat-chip>
                        </mat-chip-listbox>
                        <mat-form-field *ngIf="editingUserId === user.ID" appearance="outline">
                          <mat-select [(value)]="newRoles" multiple>
                            <mat-option value="USER">User</mat-option>
                            <mat-option value="TEAM_MANAGER">Team Manager</mat-option>
                            <mat-option value="JOB_MANAGER">Job Manager</mat-option>
                            <mat-option value="SKILL_MANAGER">Skill Manager</mat-option>
                            <mat-option value="ADMIN">Admin</mat-option>
                          </mat-select>
                        </mat-form-field>
                      </div>
                    </td>
                  </ng-container>

                  <!-- Permissions Column -->
                  <ng-container matColumnDef="permissions">
                    <th mat-header-cell *matHeaderCellDef>Permissions</th>
                    <td mat-cell *matCellDef="let user">
                      <div class="permissions-list">
                        <span class="permission-item" *ngFor="let permission of getUserPermissions(user.roles || [])">
                          <i class="fas fa-check permission-icon"></i>
                          {{ permission }}
                        </span>
                      </div>
                    </td>
                  </ng-container>

                  <!-- Actions Column -->
                  <ng-container matColumnDef="actions">
                    <th mat-header-cell *matHeaderCellDef>Actions</th>
                    <td mat-cell *matCellDef="let user">
                      <div class="user-actions">
                        <button *ngIf="editingUserId !== user.ID" mat-icon-button color="primary" 
                                (click)="editUserRole(user)" [disabled]="!canEditUser(user)">
                          <i class="fas fa-edit"></i>
                        </button>
                        <button *ngIf="editingUserId === user.ID" mat-icon-button color="primary" 
                                (click)="saveUserRole(user)">
                          <i class="fas fa-check"></i>
                        </button>
                        <button *ngIf="editingUserId === user.ID" mat-icon-button color="warn" 
                                (click)="cancelEditRole()">
                          <i class="fas fa-times"></i>
                        </button>
                        <button *ngIf="editingUserId !== user.ID" mat-icon-button color="warn" 
                                (click)="deleteUser(user)" [disabled]="!canDeleteUser(user)">
                          <i class="fas fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </ng-container>

                  <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                  <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
                </table>
              </div>
            </div>
            
            <ng-template #noUsers>
              <div class="no-users">
                <i class="fas fa-users"></i>
                <p>No users found</p>
                <small>Users will appear here as they register</small>
              </div>
            </ng-template>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .user-management-container {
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

    .promote-section,
    .users-list {
      margin-bottom: 30px;
    }

    .promote-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .full-width {
      width: 100%;
    }

    .form-actions {
      display: flex;
      gap: 15px;
      justify-content: flex-end;
    }

    .users-count-badge {
      background: #667eea;
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .users-table-container {
      overflow-x: auto;
    }

    .users-table {
      width: 100%;
      background: white;
      border-radius: 8px;
      overflow: hidden;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .user-icon {
      color: #667eea;
    }

    .role-section {
      display: flex;
      align-items: center;
    }

    .role-admin {
      background-color: #f44336 !important;
      color: white !important;
    }

    .role-skill-manager {
      background-color: #ff9800 !important;
      color: white !important;
    }

    .role-team-manager {
      background-color: #9c27b0 !important;
      color: white !important;
    }

    .role-job-manager {
      background-color: #3f51b5 !important;
      color: white !important;
    }

    .role-user {
      background-color: #4caf50 !important;
      color: white !important;
    }

    .permissions-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .permission-item {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 0.8rem;
      color: #666;
    }

    .permission-icon {
      color: #4caf50;
      font-size: 0.7rem;
    }

    .user-actions {
      display: flex;
      gap: 5px;
    }

    .no-users {
      text-align: center;
      padding: 50px 20px;
      color: #666;
    }

    .no-users i {
      font-size: 3rem;
      color: #ccc;
      margin-bottom: 20px;
    }

    .no-users p {
      font-size: 1.2rem;
      margin: 0 0 8px 0;
    }

    .no-users small {
      color: #999;
    }

    ::ng-deep .mat-mdc-table {
      background: white;
    }

    ::ng-deep .mat-mdc-header-row {
      background: #f5f5f5;
    }

    ::ng-deep .mat-mdc-row:hover {
      background: #f9f9f9;
    }
  `]
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  displayedColumns: string[] = ['name', 'email', 'role', 'permissions', 'actions'];
  editingUserId: number | null = null;
  newRoles: string[] = [];
  showPromoteForm = false;
  promoteEmail = '';

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private permissionService: PermissionService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        console.log('Users loaded:', this.users);
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.snackBar.open('Failed to load users', 'Close', { duration: 3000 });
      }
    });
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'ADMIN': return 'Administrator';
      case 'SKILL_MANAGER': return 'Skill Manager';
      case 'TEAM_MANAGER': return 'Team Manager';
      case 'JOB_MANAGER': return 'Job Manager';
      case 'USER': return 'User';
      default: return role;
    }
  }

  getRoleClass(role: string): string {
    switch (role) {
      case 'ADMIN': return 'role-admin';
      case 'SKILL_MANAGER': return 'role-skill-manager';
      case 'TEAM_MANAGER': return 'role-team-manager';
      case 'JOB_MANAGER': return 'role-job-manager';
      case 'USER': return 'role-user';
      default: return 'role-user';
    }
  }

  getUserPermissions(roles: string[]): string[] {
    const permissions = new Set<string>();
    
    // Guard against undefined, null, or non-array roles
    if (!roles || !Array.isArray(roles)) {
      return [];
    }
    
    for (const role of roles) {
      if (role === 'ADMIN') {
        permissions.add('Manage Users');
        permissions.add('Manage Jobs');
        permissions.add('Manage Skills');
        permissions.add('Manage Teams');
        permissions.add('View Reports');
      } else if (role === 'SKILL_MANAGER') {
        permissions.add('Manage Jobs');
        permissions.add('Manage Skills');
        permissions.add('Manage Teams');
        permissions.add('View Reports');
      } else if (role === 'TEAM_MANAGER') {
        permissions.add('Manage Teams');
        permissions.add('View Reports');
      } else if (role === 'JOB_MANAGER') {
        permissions.add('Manage Jobs');
        permissions.add('View Reports');
      } else if (role === 'USER') {
        permissions.add('View Data');
        permissions.add('Manage Own Profile');
      }
    }
    
    return Array.from(permissions);
  }

  canEditUser(user: User): boolean {
    return this.permissionService.isAdmin() && user.ID !== this.getCurrentUserId();
  }

  canDeleteUser(user: User): boolean {
    return this.permissionService.isAdmin() && user.ID !== this.getCurrentUserId();
  }

  getCurrentUserId(): number {
    // TODO: Obtenir l'ID de l'utilisateur actuel depuis le service d'authentification
    return 1; // Temporaire
  }

  editUserRole(user: User): void {
    this.editingUserId = user.ID;
    this.newRoles = [...(user.roles || [])];
  }

  saveUserRole(user: User): void {
    const currentRoles = user.roles || [];
    if (JSON.stringify(this.newRoles.sort()) === JSON.stringify(currentRoles.sort())) {
      this.cancelEditRole();
      return;
    }

    this.userService.updateUserRole(user.ID, this.newRoles).subscribe({
      next: (updatedUser) => {
        this.snackBar.open('User role updated successfully', 'Close', { duration: 3000 });
        this.loadUsers();
        this.cancelEditRole();
      },
      error: (error) => {
        console.error('Error updating user role:', error);
        this.snackBar.open('Failed to update user role', 'Close', { duration: 3000 });
      }
    });
  }

  cancelEditRole(): void {
    this.editingUserId = null;
    this.newRoles = [];
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      this.userService.deleteUser(user.ID).subscribe({
        next: () => {
          this.snackBar.open('User deleted successfully', 'Close', { duration: 3000 });
          this.loadUsers();
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          this.snackBar.open('Failed to delete user', 'Close', { duration: 3000 });
        }
      });
    }
  }

  promoteUser(): void {
    if (!this.promoteEmail) {
      this.snackBar.open('Please enter a user email', 'Close', { duration: 3000 });
      return;
    }

    // Check if the promoted user is the current user
    const currentUser = this.authService.getCurrentUser();
    const isPromotingSelf = currentUser && currentUser.email === this.promoteEmail;

    this.userService.promoteToAdmin(this.promoteEmail).subscribe({
      next: () => {
        this.snackBar.open('User promoted to admin successfully', 'Close', { duration: 3000 });
        this.loadUsers();
        this.cancelPromote();
        
        // If the current user was promoted, refresh their permissions
        if (isPromotingSelf) {
          this.permissionService.refreshFromAPI().subscribe({
            next: (permissions) => {
              console.log('Current user permissions refreshed after promotion:', permissions);
              this.snackBar.open('Your permissions have been updated! You now have admin access.', 'Close', { duration: 5000 });
            },
            error: (error) => {
              console.error('Error refreshing permissions:', error);
            }
          });
        }
      },
      error: (error) => {
        console.error('Error promoting user:', error);
        this.snackBar.open('Failed to promote user', 'Close', { duration: 3000 });
      }
    });
  }

  cancelPromote(): void {
    this.showPromoteForm = false;
    this.promoteEmail = '';
  }
}
