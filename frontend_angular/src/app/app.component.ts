import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterOutlet, RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { PermissionService } from './core/services/permission.service';
import { AccessibilityService } from './core/services/accessibility.service';
import { filter } from 'rxjs/operators';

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
export class AppComponent implements OnInit {
  sidenavOpen = true;
  currentPageTitle = 'Skill Matrix';

  constructor(
    public authService: AuthService,
    public permissionService: PermissionService,
    private accessibilityService: AccessibilityService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // Subscribe to permission changes to automatically update the UI
    this.permissionService.permissions$.subscribe(permissions => {
      console.log('AppComponent: Permissions updated:', permissions);
    });

    // Subscribe to auth changes
    this.authService.currentUser$.subscribe(user => {
      console.log('AppComponent: Current user changed:', user);
    });

    // Track route changes for page title
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.updatePageTitle(event.url);
    });
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      // Add skip link on client side only
      this.accessibilityService.addSkipLink();
      
      // Listen for keyboard events for accessibility
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && this.sidenavOpen) {
          this.toggleSidenav();
          this.accessibilityService.announceToScreenReader('Navigation menu closed');
        }
      });
    }
  }

  toggleSidenav() {
    this.sidenavOpen = !this.sidenavOpen;
    const message = this.sidenavOpen ? 'Navigation menu opened' : 'Navigation menu closed';
    this.accessibilityService.announceToScreenReader(message);
  }

  logout() {
    this.accessibilityService.announceToScreenReader('Logged out successfully');
    this.authService.logout();
  }

  getCurrentPageTitle(): string {
    return this.currentPageTitle;
  }

  private updatePageTitle(url: string) {
    const titleMap: { [key: string]: string } = {
      '/dashboard': 'Dashboard - Skill Matrix',
      '/skills': 'Skills Management - Skill Matrix',
      '/teams': 'Teams Management - Skill Matrix',
      '/jobs': 'Jobs Management - Skill Matrix',
      '/skill-gap': 'Team Skill Gaps Analysis - Skill Matrix',
      '/profile': 'My Profile - Skill Matrix',
      '/user-management': 'User Management - Skill Matrix'
    };

    this.currentPageTitle = titleMap[url] || 'Skill Matrix';
    
    if (isPlatformBrowser(this.platformId)) {
      document.title = this.currentPageTitle;
      this.accessibilityService.announceToScreenReader(`Navigated to ${this.currentPageTitle}`);
    }
  }
}
