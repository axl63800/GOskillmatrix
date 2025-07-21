import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PermissionService } from '../core/services/permission.service';
import { AuthService } from '../core/services/auth.service';
import { StorageCleanupService } from '../core/services/storage-cleanup.service';

@Component({
  selector: 'app-permission-debug',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="position: fixed; top: 10px; right: 10px; background: white; padding: 10px; border: 1px solid #ccc; z-index: 9999; max-width: 300px;">
      <h4>Debug Permissions</h4>
      <div *ngIf="authService.currentUser$ | async as user">
        <p><strong>User:</strong> {{ user.email }}</p>
        <p><strong>Roles:</strong> {{ user.roles.join(', ') }}</p>
      </div>
      
      <div *ngIf="permissionService.permissions$ | async as permissions">
        <h5>Permissions:</h5>
        <ul style="font-size: 12px; margin: 0; padding-left: 15px;">
          <li>canManageTeams: {{ permissions.canManageTeams }}</li>
          <li>canManageSkills: {{ permissions.canManageSkills }}</li>
          <li>canManageJobs: {{ permissions.canManageJobs }}</li>
          <li>canManageUsers: {{ permissions.canManageUsers }}</li>
          <li>canViewReports: {{ permissions.canViewReports }}</li>
        </ul>
      </div>
      
      <button (click)="refreshPermissions()" style="font-size: 12px; padding: 5px;">
        Refresh Permissions
      </button>
      <button (click)="cleanupStorage()" style="font-size: 12px; padding: 5px; margin-left: 5px;">
        Cleanup Storage
      </button>
    </div>
  `
})
export class PermissionDebugComponent {
  constructor(
    public permissionService: PermissionService,
    public authService: AuthService,
    private storageCleanup: StorageCleanupService
  ) {}

  refreshPermissions() {
    this.permissionService.refreshFromAPI().subscribe({
      next: (permissions) => {
        console.log('Manual refresh completed:', permissions);
      },
      error: (error) => {
        console.error('Manual refresh failed:', error);
      }
    });
  }

  cleanupStorage() {
    console.log('Manual storage cleanup triggered');
    this.storageCleanup.cleanupCorruptedUserData();
  }
}
