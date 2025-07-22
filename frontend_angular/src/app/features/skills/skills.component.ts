import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SkillService } from '../../core/services/skill.service';
import { PermissionService } from '../../core/services/permission.service';
import { Skill } from '../../core/models';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './skills.component.html',
  styleUrls: ['./skills.component.scss']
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

  // Edit form properties
  editingSkill: Skill | null = null;
  showAddForm: boolean = false;
  newSkill: Partial<Skill> = {
    name: '',
    description: ''
  };

  constructor(
    private skillService: SkillService,
    public permissionService: PermissionService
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
        alert('Error loading skills');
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
}
