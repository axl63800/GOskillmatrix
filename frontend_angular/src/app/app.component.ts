import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { AuthService } from './core/services/auth.service';
import { PermissionService } from './core/services/permission.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule
  ],
  template: `
    <div class="app-container">
      <mat-toolbar color="primary" class="app-header">
        <button mat-icon-button (click)="drawer.toggle()" *ngIf="authService.isAuthenticated()">
          <i class="fas fa-bars"></i>
        </button>
        <span>Skill Matrix</span>
        <span class="spacer"></span>
        <button mat-button (click)="logout()" *ngIf="authService.isAuthenticated()">
          <i class="fas fa-sign-out-alt"></i>
          Logout
        </button>
      </mat-toolbar>

      <mat-sidenav-container class="app-sidenav-container" *ngIf="authService.isAuthenticated()">
        <mat-sidenav #drawer class="app-sidenav" mode="side" opened>
          <mat-nav-list>
            <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
              <i class="fas fa-tachometer-alt"></i>
              <span>Dashboard</span>
            </a>
            <a mat-list-item routerLink="/teams" routerLinkActive="active" *ngIf="(permissionService.permissions$ | async)?.canManageTeams">
              <i class="fas fa-users"></i>
              <span>Teams</span>
            </a>
            <a mat-list-item routerLink="/skills" routerLinkActive="active" *ngIf="(permissionService.permissions$ | async)?.canManageSkills">
              <i class="fas fa-brain"></i>
              <span>Skills</span>
            </a>
            <a mat-list-item routerLink="/jobs" routerLinkActive="active" *ngIf="(permissionService.permissions$ | async)?.canManageJobs">
              <i class="fas fa-briefcase"></i>
              <span>Jobs</span>
            </a>
            <a mat-list-item routerLink="/skill-gap" routerLinkActive="active" *ngIf="(permissionService.permissions$ | async)?.canViewReports">
              <i class="fas fa-chart-bar"></i>
              <span>Skill Gap Analysis</span>
            </a>
            <a mat-list-item routerLink="/profile" routerLinkActive="active">
              <i class="fas fa-user-circle"></i>
              <span>My Profile</span>
            </a>
            <a mat-list-item routerLink="/user-management" routerLinkActive="active" *ngIf="(permissionService.permissions$ | async)?.canManageUsers">
              <i class="fas fa-users-cog"></i>
              <span>User Management</span>
            </a>
          </mat-nav-list>
        </mat-sidenav>

        <mat-sidenav-content class="main-content">
          <router-outlet></router-outlet>
        </mat-sidenav-content>
      </mat-sidenav-container>

      <div class="main-content" *ngIf="!authService.isAuthenticated()">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
  styles: [`
    .app-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .app-header {
      z-index: 1000;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .app-sidenav-container {
      flex: 1;
    }

    .app-sidenav {
      width: 250px;
    }

    .app-sidenav mat-nav-list a {
      display: flex;
      align-items: center;
      padding: 12px 16px;
    }

    .app-sidenav mat-nav-list a i {
      margin-right: 16px;
      font-size: 1.2rem;
      width: 24px;
      text-align: center;
    }

    .app-sidenav mat-nav-list a.active {
      background-color: rgba(0, 0, 0, 0.04);
    }

    .main-content {
      padding: 20px;
    }
  `]
})
export class AppComponent {
  @ViewChild('drawer') drawer!: MatSidenav;

  constructor(
    public authService: AuthService,
    public permissionService: PermissionService
  ) {
    // Subscribe to permission changes to automatically update the UI
    this.permissionService.permissions$.subscribe(permissions => {
      console.log('AppComponent: Permissions updated:', permissions);
    });

    // Subscribe to auth changes
    this.authService.currentUser$.subscribe(user => {
      console.log('AppComponent: Current user changed:', user);
    });
  }

  logout() {
    this.authService.logout();
  }
}
