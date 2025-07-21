import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { SkillService } from '../../core/services/skill.service';
import { PermissionService } from '../../core/services/permission.service';
import { Skill } from '../../core/models';
import { SkillDialogComponent } from './skill-dialog.component';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatDialogModule,
    MatSnackBarModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatChipsModule
  ],
  template: `
    <div class="skills-container">
      <div class="header">
        <div class="header-content">
          <div class="title-section">
            <i class="fas fa-brain header-icon"></i>
            <h1>Skills Management</h1>
            <div class="skills-count-badge">{{ skills?.length || 0 }} skills</div>
          </div>
          <button mat-raised-button color="primary" (click)="openSkillDialog()" class="add-button" *ngIf="permissionService.canManageSkills()">
            <i class="fas fa-plus"></i>
            Add Skill
          </button>
        </div>
        <div class="admin-note" *ngIf="!permissionService.canManageSkills()">
          <i class="fas fa-info-circle"></i>
          <span>Note: You need ADMIN or SKILL_MANAGER role to manage skills. Contact your administrator for access.</span>
        </div>
      </div>

      <!-- Filter Section -->
      <div class="filter-section">
        <mat-card class="filter-card">
          <mat-card-content>
            <div class="filters-container">
              <!-- Search Field -->
              <mat-form-field class="search-field">
                <mat-label>Search skills</mat-label>
                <input matInput [(ngModel)]="searchTerm" (input)="applyFilters()" placeholder="Enter skill name or description">
                <mat-icon matSuffix>search</mat-icon>
              </mat-form-field>

              <!-- Category Filter -->
              <mat-form-field class="category-field">
                <mat-label>Category</mat-label>
                <mat-select [(ngModel)]="selectedCategory" (selectionChange)="applyFilters()">
                  <mat-option value="">All Categories</mat-option>
                  <mat-option *ngFor="let category of skillCategories" [value]="category">
                    {{ category }}
                  </mat-option>
                </mat-select>
              </mat-form-field>

              <!-- Sort Options -->
              <mat-form-field class="sort-field">
                <mat-label>Sort by</mat-label>
                <mat-select [(ngModel)]="sortBy" (selectionChange)="applyFilters()">
                  <mat-option value="name">Name (A-Z)</mat-option>
                  <mat-option value="name-desc">Name (Z-A)</mat-option>
                  <mat-option value="date">Newest First</mat-option>
                  <mat-option value="date-desc">Oldest First</mat-option>
                </mat-select>
              </mat-form-field>

              <!-- Clear Filters -->
              <button mat-button (click)="clearFilters()" class="clear-filters-btn">
                <mat-icon>clear</mat-icon>
                Clear Filters
              </button>
            </div>

            <!-- Active Filters Display -->
            <div class="active-filters" *ngIf="hasActiveFilters()">
              <span class="filter-label">Active filters:</span>
              <mat-chip-listbox class="filters-chips">
                <mat-chip-option *ngIf="searchTerm" (removed)="clearSearch()">
                  Search: "{{ searchTerm }}"
                  <mat-icon matChipRemove>cancel</mat-icon>
                </mat-chip-option>
                <mat-chip-option *ngIf="selectedCategory" (removed)="clearCategory()">
                  Category: {{ selectedCategory }}
                  <mat-icon matChipRemove>cancel</mat-icon>
                </mat-chip-option>
              </mat-chip-listbox>
            </div>

            <!-- Results Count -->
            <div class="results-count">
              Showing {{ filteredSkills.length }} of {{ skills?.length || 0 }} skills
            </div>

            <!-- Category Legend -->
            <div class="category-legend">
              <span class="legend-label">Categories:</span>
              <div class="legend-items">
                <div class="legend-item programming">
                  <div class="legend-color"></div>
                  <span>Programming</span>
                </div>
                <div class="legend-item design">
                  <div class="legend-color"></div>
                  <span>Design</span>
                </div>
                <div class="legend-item management">
                  <div class="legend-color"></div>
                  <span>Management</span>
                </div>
                <div class="legend-item communication">
                  <div class="legend-color"></div>
                  <span>Communication</span>
                </div>
                <div class="legend-item analysis">
                  <div class="legend-color"></div>
                  <span>Analysis</span>
                </div>
                <div class="legend-item technical">
                  <div class="legend-color"></div>
                  <span>Technical</span>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="skills-grid">
        <mat-card *ngFor="let skill of filteredSkills" class="skill-card" [ngClass]="getSkillCategoryClass(skill)">
          <div class="skill-header" [ngClass]="getSkillHeaderClass(skill)">
            <div class="skill-icon">
              <i class="{{ getSkillIcon(skill.name) }}"></i>
            </div>
            <div class="skill-info">
              <h3>{{ skill.name }}</h3>
              <p class="skill-description">{{ skill.description }}</p>
            </div>
          </div>
          
          <mat-card-content class="skill-content">
            <div class="skill-stats">
              <div class="stat-item">
                <i class="fas fa-calendar-alt"></i>
                <span>{{ getFormattedDate(skill.CreatedAt) }}</span>
              </div>
              <div class="stat-item">
                <i class="fas fa-chart-line"></i>
                <span>{{ getSkillPopularity(skill.name) }}</span>
              </div>
            </div>
            
            <div class="skill-level-indicator">
              <div class="level-label">Complexity Level</div>
              <div class="level-bar">
                <div class="level-fill" [style.width.%]="getSkillComplexity(skill.name)"></div>
              </div>
            </div>
          </mat-card-content>
          
          <mat-card-actions class="skill-actions" *ngIf="permissionService.canManageSkills()">
            <button mat-button color="primary" (click)="editSkill(skill)">
              <i class="fas fa-edit"></i>
              Edit
            </button>
            <button mat-button color="warn" (click)="deleteSkill(skill)">
              <i class="fas fa-trash"></i>
              Delete
            </button>
          </mat-card-actions>
        </mat-card>
        
        <div *ngIf="skills.length === 0" class="no-skills">
          <i class="fas fa-brain"></i>
          <h3>No skills yet</h3>
          <p>Create your first skill to get started!</p>
          <button mat-raised-button color="primary" (click)="openSkillDialog()">
            <i class="fas fa-plus"></i>
            Create First Skill
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .skills-container {
      padding: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
    }

    .header {
      margin-bottom: 30px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      padding: 20px;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .title-section {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .header-icon {
      font-size: 2.5rem;
      width: 2.5rem;
      height: 2.5rem;
      color: #667eea;
    }

    .header h1 {
      margin: 0;
      color: #333;
      font-size: 2rem;
    }

    .skills-count-badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .add-button {
      border-radius: 12px;
      padding: 12px 20px;
      font-weight: 500;
    }

    .skills-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }

    .skill-card {
      border-radius: 16px;
      overflow: hidden;
      transition: all 0.3s ease;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
    }

    .skill-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 12px 35px rgba(0,0,0,0.15);
    }

    .skill-header {
      display: flex;
      align-items: center;
      padding: 20px 20px 10px;
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }

    /* Category-based colors for skill cards */
    .skill-card.programming {
      border-left: 4px solid #4caf50;
    }

    .skill-card.programming .skill-header {
      background: linear-gradient(135deg, #4caf50 0%, #8bc34a 100%);
    }

    .skill-card.design {
      border-left: 4px solid #e91e63;
    }

    .skill-card.design .skill-header {
      background: linear-gradient(135deg, #e91e63 0%, #f06292 100%);
    }

    .skill-card.management {
      border-left: 4px solid #ff9800;
    }

    .skill-card.management .skill-header {
      background: linear-gradient(135deg, #ff9800 0%, #ffb74d 100%);
    }

    .skill-card.communication {
      border-left: 4px solid #9c27b0;
    }

    .skill-card.communication .skill-header {
      background: linear-gradient(135deg, #9c27b0 0%, #ba68c8 100%);
    }

    .skill-card.analysis {
      border-left: 4px solid #2196f3;
    }

    .skill-card.analysis .skill-header {
      background: linear-gradient(135deg, #2196f3 0%, #64b5f6 100%);
    }

    .skill-card.technical {
      border-left: 4px solid #607d8b;
    }

    .skill-card.technical .skill-header {
      background: linear-gradient(135deg, #607d8b 0%, #90a4ae 100%);
    }

    /* Category badges in skill icon */
    .skill-card.programming .skill-icon {
      background: rgba(76, 175, 80, 0.2);
    }

    .skill-card.design .skill-icon {
      background: rgba(233, 30, 99, 0.2);
    }

    .skill-card.management .skill-icon {
      background: rgba(255, 152, 0, 0.2);
    }

    .skill-card.communication .skill-icon {
      background: rgba(156, 39, 176, 0.2);
    }

    .skill-card.analysis .skill-icon {
      background: rgba(33, 150, 243, 0.2);
    }

    .skill-card.technical .skill-icon {
      background: rgba(96, 125, 139, 0.2);
    }

    .skill-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 15px;
      backdrop-filter: blur(10px);
    }

    .skill-icon i {
      font-size: 2rem;
    }

    .stat-item i {
      font-size: 1.2rem;
      width: 1.2rem;
    }

    .no-skills i {
      font-size: 4rem;
      color: #ccc;
      margin-bottom: 20px;
    }

    .skill-info h3 {
      margin: 0 0 5px;
      font-size: 1.3rem;
      font-weight: 600;
    }

    .skill-description {
      margin: 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }

    .skill-content {
      padding: 20px !important;
    }

    .skill-stats {
      display: flex;
      justify-content: space-between;
      margin-bottom: 15px;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9rem;
      color: #666;
    }

    .skill-level-indicator {
      margin-top: 15px;
    }

    .level-label {
      font-size: 0.8rem;
      color: #666;
      margin-bottom: 5px;
    }

    .level-bar {
      height: 8px;
      background: #f0f0f0;
      border-radius: 4px;
      overflow: hidden;
    }

    .level-fill {
      height: 100%;
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      transition: width 0.3s ease;
    }

    .skill-actions {
      padding: 0 20px 20px !important;
      display: flex;
      justify-content: space-between;
    }

    .skill-actions button {
      flex: 1;
      margin: 0 5px;
      border-radius: 8px;
    }

    .no-skills {
      grid-column: 1 / -1;
      text-align: center;
      padding: 60px 20px;
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .no-skills h3 {
      color: #666;
      margin: 10px 0;
    }

    .no-skills p {
      color: #999;
      margin-bottom: 30px;
    }

    .admin-note {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(255, 255, 255, 0.1);
      padding: 10px 15px;
      border-radius: 6px;
      margin-top: 15px;
      color: white;
      font-size: 0.9rem;
    }

    .admin-note i {
      color: #ffd700;
    }

    /* Filter Section Styles */
    .filter-section {
      margin-bottom: 24px;
    }

    .filter-card {
      background: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    }

    .filters-container {
      display: flex;
      gap: 16px;
      align-items: flex-end;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }

    .search-field {
      flex: 2;
      min-width: 200px;
    }

    .category-field,
    .sort-field {
      flex: 1;
      min-width: 150px;
    }

    .clear-filters-btn {
      margin-left: auto;
      border: 1px solid #ddd;
      border-radius: 8px;
    }

    .active-filters {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #eee;
    }

    .filter-label {
      font-weight: 500;
      color: #666;
      margin-right: 8px;
    }

    .filters-chips {
      display: inline-flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .results-count {
      text-align: center;
      color: #666;
      font-size: 14px;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #eee;
    }

    /* Category Legend */
    .category-legend {
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #eee;
    }

    .legend-label {
      font-weight: 500;
      color: #666;
      margin-bottom: 8px;
      display: block;
    }

    .legend-items {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      justify-content: center;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #666;
    }

    .legend-color {
      width: 12px;
      height: 12px;
      border-radius: 3px;
    }

    .legend-item.programming .legend-color {
      background: linear-gradient(135deg, #4caf50 0%, #8bc34a 100%);
    }

    .legend-item.design .legend-color {
      background: linear-gradient(135deg, #e91e63 0%, #f06292 100%);
    }

    .legend-item.management .legend-color {
      background: linear-gradient(135deg, #ff9800 0%, #ffb74d 100%);
    }

    .legend-item.communication .legend-color {
      background: linear-gradient(135deg, #9c27b0 0%, #ba68c8 100%);
    }

    .legend-item.analysis .legend-color {
      background: linear-gradient(135deg, #2196f3 0%, #64b5f6 100%);
    }

    .legend-item.technical .legend-color {
      background: linear-gradient(135deg, #607d8b 0%, #90a4ae 100%);
    }

    @media (max-width: 768px) {
      .filters-container {
        flex-direction: column;
        align-items: stretch;
      }

      .search-field,
      .category-field,
      .sort-field {
        flex: none;
        width: 100%;
      }

      .clear-filters-btn {
        margin-left: 0;
        align-self: center;
      }
    }
  `]
})
export class SkillsComponent implements OnInit {
  skills: Skill[] = [];
  filteredSkills: Skill[] = [];
  displayedColumns: string[] = ['name', 'description', 'createdAt', 'actions'];
  
  // Filter properties
  searchTerm: string = '';
  selectedCategory: string = '';
  sortBy: string = 'name';
  skillCategories: string[] = [];

  constructor(
    private skillService: SkillService,
    public permissionService: PermissionService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSkills();
  }

  loadSkills(): void {
    this.skillService.getSkills().subscribe({
      next: (skills) => {
        this.skills = skills || [];
        this.extractCategories();
        this.applyFilters();
        console.log('Skills loaded:', this.skills);
      },
      error: (error) => {
        console.error('Error loading skills:', error);
        this.snackBar.open('Error loading skills', 'Close', { duration: 5000 });
      }
    });
  }

  extractCategories(): void {
    // Extract unique categories from skill descriptions or create basic categories
    const categories = new Set<string>();
    
    this.skills.forEach(skill => {
      const category = this.getSkillCategory(skill);
      switch (category) {
        case 'programming':
          categories.add('Programming');
          break;
        case 'design':
          categories.add('Design');
          break;
        case 'management':
          categories.add('Management');
          break;
        case 'communication':
          categories.add('Communication');
          break;
        case 'analysis':
          categories.add('Analysis');
          break;
        default:
          categories.add('Technical');
          break;
      }
    });
    
    this.skillCategories = Array.from(categories).sort();
  }

  applyFilters(): void {
    let filtered = [...this.skills];

    // Apply search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(skill => 
        skill.name.toLowerCase().includes(term) || 
        (skill.description && skill.description.toLowerCase().includes(term))
      );
    }

    // Apply category filter
    if (this.selectedCategory) {
      filtered = filtered.filter(skill => {
        const category = this.getSkillCategory(skill);
        const categoryMap: { [key: string]: string } = {
          'Programming': 'programming',
          'Design': 'design',
          'Management': 'management',
          'Communication': 'communication',
          'Analysis': 'analysis',
          'Technical': 'technical'
        };
        
        return categoryMap[this.selectedCategory] === category;
      });
    }

    // Apply sorting
    switch (this.sortBy) {
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'date':
        filtered.sort((a, b) => new Date(b.CreatedAt || 0).getTime() - new Date(a.CreatedAt || 0).getTime());
        break;
      case 'date-desc':
        filtered.sort((a, b) => new Date(a.CreatedAt || 0).getTime() - new Date(b.CreatedAt || 0).getTime());
        break;
    }

    this.filteredSkills = filtered;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.sortBy = 'name';
    this.applyFilters();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.applyFilters();
  }

  clearCategory(): void {
    this.selectedCategory = '';
    this.applyFilters();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchTerm || this.selectedCategory);
  }

  getSkillCategory(skill: Skill): string {
    const name = skill.name.toLowerCase();
    const desc = skill.description?.toLowerCase() || '';
    
    if (name.includes('programming') || name.includes('coding') || name.includes('development') || 
        desc.includes('programming') || desc.includes('coding') || desc.includes('development') ||
        name.includes('javascript') || name.includes('python') || name.includes('java') ||
        name.includes('angular') || name.includes('react') || name.includes('node') ||
        name.includes('typescript') || name.includes('html') || name.includes('css')) {
      return 'programming';
    } else if (name.includes('design') || name.includes('ui') || name.includes('ux') ||
               desc.includes('design') || desc.includes('ui') || desc.includes('ux')) {
      return 'design';
    } else if (name.includes('management') || name.includes('leadership') ||
               desc.includes('management') || desc.includes('leadership')) {
      return 'management';
    } else if (name.includes('communication') || name.includes('presentation') ||
               desc.includes('communication') || desc.includes('presentation')) {
      return 'communication';
    } else if (name.includes('analysis') || name.includes('data') ||
               desc.includes('analysis') || desc.includes('data')) {
      return 'analysis';
    } else {
      return 'technical';
    }
  }

  getSkillCategoryClass(skill: Skill): string {
    return this.getSkillCategory(skill);
  }

  getSkillHeaderClass(skill: Skill): string {
    return `header-${this.getSkillCategory(skill)}`;
  }

  openSkillDialog(skill?: Skill): void {
    const dialogRef = this.dialog.open(SkillDialogComponent, {
      width: '500px',
      data: skill
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadSkills();
      }
    });
  }

  editSkill(skill: Skill): void {
    this.openSkillDialog(skill);
  }

  deleteSkill(skill: Skill): void {
    if (confirm(`Are you sure you want to delete skill "${skill.name}"?`)) {
      this.skillService.deleteSkill(skill.ID).subscribe({
        next: () => {
          this.snackBar.open('Skill deleted successfully', 'Close', { duration: 3000 });
          this.loadSkills();
        },
        error: (error) => {
          console.error('Error deleting skill:', error);
          this.snackBar.open('Error deleting skill', 'Close', { duration: 5000 });
        }
      });
    }
  }

  getSkillIcon(skillName: string): string {
    const iconMap: { [key: string]: string } = {
      'javascript': 'fab fa-js-square',
      'angular': 'fab fa-angular',
      'react': 'fab fa-react',
      'go': 'fas fa-code',
      'postgresql': 'fas fa-database',
      'docker': 'fab fa-docker',
      'python': 'fab fa-python',
      'java': 'fab fa-java',
      'css': 'fab fa-css3-alt',
      'html': 'fab fa-html5',
      'typescript': 'fas fa-code',
      'node': 'fab fa-node-js',
      'mongodb': 'fas fa-leaf',
      'kubernetes': 'fas fa-dharmachakra',
      'aws': 'fab fa-aws'
    };

    const lowercaseName = skillName.toLowerCase();
    for (const [key, icon] of Object.entries(iconMap)) {
      if (lowercaseName.includes(key)) {
        return icon;
      }
    }
    
    return 'fas fa-brain';
  }

  getFormattedDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  }

  getSkillPopularity(skillName: string): string {
    const popularSkills = ['javascript', 'python', 'java', 'react', 'angular'];
    const lowercaseName = skillName.toLowerCase();
    
    if (popularSkills.some(skill => lowercaseName.includes(skill))) {
      return 'High demand';
    }
    return 'Growing';
  }

  getSkillComplexity(skillName: string): number {
    const complexityMap: { [key: string]: number } = {
      'javascript': 70,
      'angular': 85,
      'react': 75,
      'go': 80,
      'postgresql': 75,
      'docker': 90,
      'python': 60,
      'java': 85,
      'css': 50,
      'html': 30
    };

    const lowercaseName = skillName.toLowerCase();
    for (const [key, complexity] of Object.entries(complexityMap)) {
      if (lowercaseName.includes(key)) {
        return complexity;
      }
    }
    
    return 65; // Default complexity
  }
}
