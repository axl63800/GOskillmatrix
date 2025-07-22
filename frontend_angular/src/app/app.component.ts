import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { PermissionService } from './core/services/permission.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  sidenavOpen = true;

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

  toggleSidenav() {
    this.sidenavOpen = !this.sidenavOpen;
  }

  logout() {
    this.authService.logout();
  }
}
