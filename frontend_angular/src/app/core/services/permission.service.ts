import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth.service';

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
    // Écouter les changements d'authentification
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.updatePermissions(user.role);
      } else {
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

  private updatePermissions(role: string): void {
    const permissions: UserPermissions = {
      canManageJobs: role === 'ADMIN' || role === 'SKILL_MANAGER' || role === 'JOB_MANAGER',
      canManageSkills: role === 'ADMIN' || role === 'SKILL_MANAGER',
      canManageTeams: role === 'ADMIN' || role === 'SKILL_MANAGER' || role === 'TEAM_MANAGER',
      canManageUsers: role === 'ADMIN',
      canViewReports: role === 'ADMIN' || role === 'SKILL_MANAGER' || role === 'TEAM_MANAGER' || role === 'JOB_MANAGER',
      isAdmin: role === 'ADMIN',
      isSkillManager: role === 'SKILL_MANAGER',
      isTeamManager: role === 'TEAM_MANAGER',
      isJobManager: role === 'JOB_MANAGER',
      isUser: role === 'USER'
    };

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
}
