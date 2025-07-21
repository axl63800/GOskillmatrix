import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { AuthService } from './auth.service';
import { User } from '../models';

export interface UserPermissions {
  canManageJobs: boolean;
  canManageSkills: boolean;
  canManageTeams: boolean;
  canManageUsers: boolean;
  canViewReports: boolean;
  isAdmin: boolean;
  isSkillManager: boolean;
  isTeamManager: boolean;
  isJobManager: boolean;
  isUser: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private permissionsSubject = new BehaviorSubject<UserPermissions>(this.getDefaultPermissions());
  public permissions$ = this.permissionsSubject.asObservable();

  constructor(private authService: AuthService) {
    // Initialiser avec l'utilisateur actuel s'il existe
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && currentUser.roles) {
      console.log('PermissionService: Initializing with current user roles:', currentUser.roles);
      this.updatePermissions(currentUser.roles);
    } else {
      console.log('PermissionService: No current user or roles, setting default permissions');
      this.permissionsSubject.next(this.getDefaultPermissions());
    }

    // Écouter les changements d'authentification
    this.authService.currentUser$.subscribe(user => {
      console.log('PermissionService: User changed:', user);
      if (user && user.roles) {
        console.log('PermissionService: Updating permissions for roles:', user.roles);
        this.updatePermissions(user.roles);
      } else {
        console.log('PermissionService: No user or roles, setting default permissions');
        this.permissionsSubject.next(this.getDefaultPermissions());
      }
    });
  }

  private getDefaultPermissions(): UserPermissions {
    return {
      canManageJobs: false,
      canManageSkills: false,
      canManageTeams: false,
      canManageUsers: false,
      canViewReports: false,
      isAdmin: false,
      isSkillManager: false,
      isTeamManager: false,
      isJobManager: false,
      isUser: false
    };
  }

  private updatePermissions(roles: string[]): void {
    console.log('PermissionService: updatePermissions called with roles:', roles);
    
    // Vérification de sécurité pour éviter l'erreur "Cannot read properties of undefined"
    if (!roles || !Array.isArray(roles)) {
      console.warn('PermissionService: Invalid roles provided, using default permissions');
      this.permissionsSubject.next(this.getDefaultPermissions());
      return;
    }
    
    const permissions: UserPermissions = {
      canManageJobs: roles.includes('ADMIN') || roles.includes('SKILL_MANAGER') || roles.includes('JOB_MANAGER'),
      canManageSkills: roles.includes('ADMIN') || roles.includes('SKILL_MANAGER'),
      canManageTeams: roles.includes('ADMIN') || roles.includes('SKILL_MANAGER') || roles.includes('TEAM_MANAGER'),
      canManageUsers: roles.includes('ADMIN'),
      canViewReports: roles.includes('ADMIN') || roles.includes('SKILL_MANAGER') || roles.includes('TEAM_MANAGER') || roles.includes('JOB_MANAGER'),
      isAdmin: roles.includes('ADMIN'),
      isSkillManager: roles.includes('SKILL_MANAGER'),
      isTeamManager: roles.includes('TEAM_MANAGER'),
      isJobManager: roles.includes('JOB_MANAGER'),
      isUser: roles.includes('USER')
    };

    console.log('PermissionService: Computed permissions:', permissions);
    this.permissionsSubject.next(permissions);
  }

  getCurrentPermissions(): UserPermissions {
    return this.permissionsSubject.value;
  }

  hasPermission(permission: keyof UserPermissions): boolean {
    return this.getCurrentPermissions()[permission];
  }

  canManageJobs(): boolean {
    return this.hasPermission('canManageJobs');
  }

  canManageSkills(): boolean {
    return this.hasPermission('canManageSkills');
  }

  canManageTeams(): boolean {
    return this.hasPermission('canManageTeams');
  }

  canManageUsers(): boolean {
    return this.hasPermission('canManageUsers');
  }

  canViewReports(): boolean {
    return this.hasPermission('canViewReports');
  }

  isAdmin(): boolean {
    return this.hasPermission('isAdmin');
  }

  isSkillManager(): boolean {
    return this.hasPermission('isSkillManager');
  }

  isTeamManager(): boolean {
    return this.hasPermission('isTeamManager');
  }

  isJobManager(): boolean {
    return this.hasPermission('isJobManager');
  }

  isUser(): boolean {
    return this.hasPermission('isUser');
  }

  // Force refresh of permissions from current user
  refreshPermissions(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.updatePermissions(currentUser.roles);
    }
  }

  // Refresh user data and permissions from API
  refreshFromAPI(): Observable<UserPermissions> {
    return this.authService.refreshCurrentUser().pipe(
      map((user: User) => {
        this.updatePermissions(user.roles);
        return this.getCurrentPermissions();
      })
    );
  }
}
