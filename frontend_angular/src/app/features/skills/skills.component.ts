import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SkillService, AdvancedSearchParams, SearchResult } from '../../core/services/skill.service';
import { PermissionService } from '../../core/services/permission.service';
import { ExportService } from '../../services/export.service';
import { AdvancedFiltersComponent } from '../../shared/components/advanced-filters/advanced-filters.component';
import { Skill } from '../../core/models';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AdvancedFiltersComponent
  ],
  templateUrl: './skills.component.html',
  styleUrls: ['./skills.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SkillsComponent implements OnInit {
  skills: Skill[] = [];
  filteredSkills: Skill[] = [];
  displayedColumns: string[] = ['name', 'description', 'createdAt', 'actions'];
  
  // Advanced search properties
  isUsingAdvancedSearch = false;
  currentSearchParams: AdvancedSearchParams = {};
  searchResult: SearchResult<Skill> | null = null;
  availableCategories: string[] = [];

  // Pagination properties
  currentPage: number = 1;
  itemsPerPage: number = 12;
  totalPages: number = 1;
  paginatedSkills: Skill[] = [];

  // UI state
  showExportDropdown: boolean = false;
  isLoadingSearch = false;

  // Edit form properties
  editingSkill: Skill | null = null;
  showAddForm: boolean = false;
  newSkill: Partial<Skill> = {
    name: '',
    description: ''
  };

  private readonly complexityMap: Record<string, number> = {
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

  private categoryCache = new Map<number, string>();
  private complexityCache = new Map<string, number>();

  constructor(
    private skillService: SkillService,
    public permissionService: PermissionService,
    private exportService: ExportService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAvailableCategories();
    this.loadSkills();
  }

  loadAvailableCategories(): void {
    this.skillService.getSkillCategories().subscribe({
      next: (response) => {
        this.availableCategories = response.categories || [];
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.cdr.markForCheck();
      }
    });
  }

  loadSkills(): void {
    // Use simple API call for initial load
    this.skillService.getSkills().subscribe({
      next: (result) => {
        // Handle both array and SearchResult responses
        if (Array.isArray(result)) {
          this.skills = result;
        } else {
          this.skills = result.data || [];
          this.searchResult = result;
        }
        this.categoryCache.clear();
        this.filteredSkills = [...this.skills];
        this.currentPage = 1;
        this.updatePagination();
        console.log('Skills loaded:', this.skills);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading skills:', error);
        alert('Error loading skills');
        this.cdr.markForCheck();
      }
    });
  }

  // Handle advanced search filters
  onAdvancedFiltersChanged(searchParams: AdvancedSearchParams): void {
    this.isUsingAdvancedSearch = true;
    this.currentSearchParams = searchParams;
    this.isLoadingSearch = true;
    
    this.skillService.searchSkillsAdvanced(searchParams).subscribe({
      next: (result) => {
        this.searchResult = result;
        this.skills = result.data || [];
        this.totalPages = result.total_pages || 1;
        this.currentPage = result.page || 1;
        this.itemsPerPage = result.page_size || 12;
        this.categoryCache.clear();
        
        // For advanced search, use results directly (server-side pagination)
        this.paginatedSkills = this.skills;
        this.filteredSkills = this.skills;
        this.isLoadingSearch = false;
        
        console.log('Advanced search results:', result);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error in advanced search:', error);
        this.isLoadingSearch = false;
        alert('Error performing advanced search');
        this.cdr.markForCheck();
      }
    });
  }

  // Switch back to basic filtering
  resetToBasicFiltering(): void {
    this.isUsingAdvancedSearch = false;
    this.searchResult = null;
    this.currentSearchParams = {};
    this.loadSkills();
  }

  private updatePagination(): void {
    this.totalPages = Math.max(1, Math.ceil((this.filteredSkills.length || 0) / this.itemsPerPage));
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedSkills = this.filteredSkills.slice(startIndex, endIndex);
    this.cdr.markForCheck();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      
      if (this.isUsingAdvancedSearch) {
        const searchParams = { 
          ...this.currentSearchParams, 
          page,
          pageSize: this.itemsPerPage
        };
        this.onAdvancedFiltersChanged(searchParams);
      } else {
        this.updatePagination();
      }
    }
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  changeItemsPerPage(value: number | string): void {
    const items = typeof value === 'string' ? parseInt(value, 10) : value;
    if (!Number.isFinite(items) || items <= 0) {
      return;
    }

    this.itemsPerPage = items;
    
    if (this.isUsingAdvancedSearch) {
      const searchParams = { 
        ...this.currentSearchParams, 
        pageSize: items,
        page: 1 
      };
      this.onAdvancedFiltersChanged(searchParams);
    } else {
      this.currentPage = 1;
      this.updatePagination();
    }
  }

  get totalItemsCount(): number {
    if (this.isUsingAdvancedSearch && this.searchResult) {
      return this.searchResult.total ?? this.paginatedSkills.length;
    }
    return this.filteredSkills.length;
  }

  get paginationRangeStart(): number {
    if (this.totalItemsCount === 0) {
      return 0;
    }
    return ((this.currentPage - 1) * this.itemsPerPage) + 1;
  }

  get paginationRangeEnd(): number {
    if (this.totalItemsCount === 0) {
      return 0;
    }

    const total = this.isUsingAdvancedSearch && this.searchResult
      ? this.searchResult.total ?? this.paginatedSkills.length
      : this.filteredSkills.length;

    return Math.min(this.currentPage * this.itemsPerPage, total);
  }

  shouldShowPaginationControls(): boolean {
    if (this.isUsingAdvancedSearch) {
      return (this.searchResult?.total ?? 0) > 0;
    }
    return this.filteredSkills.length > 0;
  }

  // Export methods
  exportToPDF(): void {
    const skillsToExport = this.filteredSkills.length > 0 ? this.filteredSkills : this.skills;
    const title = this.getExportTitle();
    this.exportService.exportSkillsToPDF(skillsToExport, title);
  }

  exportToExcel(): void {
    const skillsToExport = this.filteredSkills.length > 0 ? this.filteredSkills : this.skills;
    const filename = this.getExportFilename();
    this.exportService.exportSkillsToExcel(skillsToExport, filename);
  }

  exportToCSV(): void {
    const skillsToExport = this.filteredSkills.length > 0 ? this.filteredSkills : this.skills;
    const filename = this.getExportFilename();
    this.exportService.exportSkillsToCSV(skillsToExport, filename);
  }

  private getExportTitle(): string {
    if (this.isUsingAdvancedSearch) {
      const filters: string[] = [];
      const params = this.currentSearchParams;

      if (params.query) filters.push(`query: "${params.query}"`);
      if (params.categories?.length) filters.push(`categories: ${params.categories.join(', ')}`);
      if (params.dateFrom) filters.push(`from: ${params.dateFrom}`);
      if (params.dateTo) filters.push(`to: ${params.dateTo}`);
      if (params.sortBy) {
        const sortDetail = params.sortOrder ? `${params.sortBy} ${params.sortOrder}` : params.sortBy;
        filters.push(`sort: ${sortDetail}`);
      }

      const filterText = filters.length ? ` (${filters.join(', ')})` : '';
      return `Skills Report${filterText}`;
    }

    return 'Skills Report';
  }

  private getExportFilename(): string {
    const timestamp = new Date().toISOString().split('T')[0];
    const filters: string[] = [];

    if (this.isUsingAdvancedSearch) {
      if (this.currentSearchParams.query) filters.push('query');
      if (this.currentSearchParams.categories?.length) filters.push('categories');
      if (this.currentSearchParams.sortBy) filters.push('sorted');
    }

    const filterText = filters.length ? `-${filters.join('-')}` : '';
    return `skills-export${filterText}-${timestamp}`;
  }

  getSkillCategory(skill: Skill): string {
	const cacheKey = skill.ID;
	if (cacheKey && this.categoryCache.has(cacheKey)) {
		return this.categoryCache.get(cacheKey)!;
	}

	const computed = this.computeSkillCategory(skill);
	if (cacheKey) {
		this.categoryCache.set(cacheKey, computed);
	}
	return computed;
  }

  private computeSkillCategory(skill: Skill): string {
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
    if (skill) {
      this.editingSkill = { ...skill };
    } else {
      this.showAddForm = true;
      this.newSkill = { name: '', description: '' };
    }
  }

  editSkill(skill: Skill): void {
    this.editingSkill = { ...skill };
  }

  cancelEdit(): void {
    this.editingSkill = null;
    this.showAddForm = false;
    this.newSkill = { name: '', description: '' };
  }

  saveSkill(): void {
    if (this.editingSkill) {
      // Update existing skill
      this.skillService.updateSkill(this.editingSkill.ID, this.editingSkill).subscribe({
        next: () => {
          alert('Skill updated successfully');
          this.editingSkill = null;
          this.loadSkills();
        },
        error: (error) => {
          console.error('Error updating skill:', error);
          alert('Error updating skill');
        }
      });
    }
  }

  addSkill(): void {
    if (this.newSkill.name && this.newSkill.name.trim()) {
      this.skillService.createSkill(this.newSkill as Skill).subscribe({
        next: () => {
          alert('Skill added successfully');
          this.showAddForm = false;
          this.newSkill = { name: '', description: '' };
          this.loadSkills();
        },
        error: (error) => {
          console.error('Error adding skill:', error);
          alert('Error adding skill');
        }
      });
    }
  }

  deleteSkill(skill: Skill): void {
    if (confirm(`Are you sure you want to delete skill "${skill.name}"?`)) {
      this.skillService.deleteSkill(skill.ID).subscribe({
        next: () => {
          alert('Skill deleted successfully');
          this.loadSkills();
        },
        error: (error) => {
          console.error('Error deleting skill:', error);
          alert('Error deleting skill');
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
    const cacheKey = skillName.toLowerCase();
    if (this.complexityCache.has(cacheKey)) {
      return this.complexityCache.get(cacheKey)!;
    }

    const complexity = this.computeSkillComplexity(cacheKey);
    this.complexityCache.set(cacheKey, complexity);
    return complexity;
  }

  private computeSkillComplexity(lowercaseName: string): number {
    for (const [key, complexity] of Object.entries(this.complexityMap)) {
      if (lowercaseName.includes(key)) {
        return complexity;
      }
    }
    
    return 65; // Default complexity
  }

  getSimulatedSkillLevel(skill: Skill): number {
    // Simulate skill difficulty level based on skill characteristics
    const complexity = this.getSkillComplexity(skill.name);
    const category = this.getSkillCategory(skill);
    
    // Base level calculation
    let level = 3; // Default middle level
    
    // Adjust based on complexity
    if (complexity >= 90) level = 5;
    else if (complexity >= 80) level = 4;
    else if (complexity >= 70) level = 3;
    else if (complexity >= 50) level = 2;
    else level = 1;
    
    // Adjust based on category
    switch (category) {
      case 'programming':
        level = Math.min(5, level + 1); // Programming skills are generally advanced
        break;
      case 'management':
        level = Math.max(3, level); // Management skills are mid to high level
        break;
      case 'communication':
        level = Math.max(1, level - 1); // Communication skills often start easier
        break;
    }
    
    return Math.max(1, Math.min(5, level)); // Ensure level is between 1-5
  }

  trackBySkillId(_index: number, skill: Skill): number {
    return skill.ID;
  }
}
