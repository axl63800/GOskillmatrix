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
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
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
