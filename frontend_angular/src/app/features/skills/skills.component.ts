import { Component, OnInit } from '@angular/core';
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
  styleUrls: ['./skills.component.scss']
})
export class SkillsComponent implements OnInit {
  Math = Math; // Pour utiliser Math dans le template
  skills: Skill[] = [];
  filteredSkills: Skill[] = [];
  displayedColumns: string[] = ['name', 'description', 'createdAt', 'actions'];
  
  // Advanced search properties
  isUsingAdvancedSearch = false;
  currentSearchParams: AdvancedSearchParams = {};
  searchResult: SearchResult<Skill> | null = null;
  availableCategories: string[] = [];
  
  // Legacy filter properties (kept for basic filtering)
  searchTerm: string = '';
  selectedCategory: string = '';
  selectedMinLevel: number | null = null;
  selectedMaxLevel: number | null = null;
  sortBy: string = 'name';
  skillCategories: string[] = [];
  skillLevels: number[] = [1, 2, 3, 4, 5];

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

  constructor(
    private skillService: SkillService,
    public permissionService: PermissionService,
    private exportService: ExportService
  ) {}

  ngOnInit(): void {
    this.loadAvailableCategories();
    this.loadSkills();
  }

  loadAvailableCategories(): void {
    this.skillService.getSkillCategories().subscribe({
      next: (response) => {
        this.availableCategories = response.categories || [];
      },
      error: (error) => {
        console.error('Error loading categories:', error);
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
        this.extractCategories();
        this.applyFilters();
        console.log('Skills loaded:', this.skills);
      },
      error: (error) => {
        console.error('Error loading skills:', error);
        alert('Error loading skills');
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
        
        // For advanced search, use results directly (server-side pagination)
        this.paginatedSkills = this.skills;
        this.filteredSkills = this.skills;
        this.isLoadingSearch = false;
        
        console.log('Advanced search results:', result);
      },
      error: (error) => {
        console.error('Error in advanced search:', error);
        this.isLoadingSearch = false;
        alert('Error performing advanced search');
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

    // Apply level filters (simulated based on skill complexity)
    if (this.selectedMinLevel !== null || this.selectedMaxLevel !== null) {
      filtered = filtered.filter(skill => {
        const simulatedLevel = this.getSimulatedSkillLevel(skill);
        const minCheck = this.selectedMinLevel === null || simulatedLevel >= this.selectedMinLevel;
        const maxCheck = this.selectedMaxLevel === null || simulatedLevel <= this.selectedMaxLevel;
        return minCheck && maxCheck;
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
      case 'level':
        filtered.sort((a, b) => this.getSimulatedSkillLevel(a) - this.getSimulatedSkillLevel(b));
        break;
      case 'level-desc':
        filtered.sort((a, b) => this.getSimulatedSkillLevel(b) - this.getSimulatedSkillLevel(a));
        break;
    }

    this.filteredSkills = filtered;
    this.currentPage = 1; // Reset to first page
    this.updatePagination();
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredSkills.length / this.itemsPerPage);
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedSkills = this.filteredSkills.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      
      if (this.isUsingAdvancedSearch) {
        // For advanced search, request new page from server
        const searchParams = { 
          ...this.currentSearchParams, 
          page: page 
        };
        this.onAdvancedFiltersChanged(searchParams);
      } else {
        // For basic filtering, use client-side pagination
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

  changeItemsPerPage(items: number): void {
    this.itemsPerPage = items;
    
    if (this.isUsingAdvancedSearch) {
      // For advanced search, request new page size from server
      const searchParams = { 
        ...this.currentSearchParams, 
        pageSize: items,
        page: 1 
      };
      this.onAdvancedFiltersChanged(searchParams);
    } else {
      // For basic filtering, use client-side pagination
      this.currentPage = 1;
      this.applyFilters();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    const startPage = Math.max(1, this.currentPage - Math.floor(maxPagesToShow / 2));
    const endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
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
    const filters = [];
    if (this.searchTerm) filters.push(`search: "${this.searchTerm}"`);
    if (this.selectedCategory) filters.push(`category: ${this.selectedCategory}`);
    if (this.selectedMinLevel !== null) filters.push(`min level: ${this.selectedMinLevel}`);
    if (this.selectedMaxLevel !== null) filters.push(`max level: ${this.selectedMaxLevel}`);
    
    const filterText = filters.length > 0 ? ` (${filters.join(', ')})` : '';
    return `Skills Report${filterText}`;
  }

  private getExportFilename(): string {
    const timestamp = new Date().toISOString().split('T')[0];
    const filters = [];
    if (this.searchTerm) filters.push('filtered');
    if (this.selectedCategory) filters.push(this.selectedCategory.toLowerCase());
    
    const filterText = filters.length > 0 ? `-${filters.join('-')}` : '';
    return `skills-export${filterText}-${timestamp}`;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.selectedMinLevel = null;
    this.selectedMaxLevel = null;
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

  clearLevelFilters(): void {
    this.selectedMinLevel = null;
    this.selectedMaxLevel = null;
    this.applyFilters();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchTerm || this.selectedCategory || this.selectedMinLevel !== null || this.selectedMaxLevel !== null);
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
}
