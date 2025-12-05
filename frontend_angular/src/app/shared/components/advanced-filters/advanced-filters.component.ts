import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdvancedSearchParams } from '../../../core/services/skill.service';

@Component({
  selector: 'app-advanced-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="advanced-filters" [class.expanded]="isExpanded">
      <!-- Toggle Button -->
      <div class="filter-toggle">
        <button 
          class="toggle-btn"
          (click)="toggleFilters()"
          [attr.aria-expanded]="isExpanded"
          aria-controls="advanced-filters-content">
          <i class="fas fa-filter"></i>
          <span>Advanced Filters</span>
          <i class="fas fa-chevron-down toggle-icon" [class.rotated]="isExpanded"></i>
        </button>
        
        <div class="active-filters-count" *ngIf="getActiveFiltersCount() > 0">
          {{ getActiveFiltersCount() }} active
        </div>
      </div>

      <!-- Advanced Filters Content -->
      <div id="advanced-filters-content" class="filters-content" *ngIf="isExpanded">
        <div class="filters-grid">
          
          <!-- Enhanced Search -->
          <div class="filter-group">
            <label class="filter-label">
              <i class="fas fa-search"></i>
              Enhanced Search
            </label>
            <div class="search-options">
              <input 
                type="text" 
                class="filter-input"
                [(ngModel)]="filters.query"
                (input)="onFiltersChange()"
                placeholder="Search skills..."
                [attr.aria-label]="'Search in ' + filters.searchFields?.join(', ')">
              
              <div class="search-settings">
                <label class="checkbox-label">
                  <input 
                    type="checkbox" 
                    [(ngModel)]="filters.exactMatch"
                    (change)="onFiltersChange()">
                  <span class="checkmark"></span>
                  Exact match
                </label>
                
                <div class="search-fields">
                  <span class="field-label">Search in:</span>
                  <label class="checkbox-label" *ngFor="let field of availableSearchFields">
                    <input 
                      type="checkbox" 
                      [checked]="isFieldSelected(field.value)"
                      (change)="toggleSearchField(field.value)">
                    <span class="checkmark"></span>
                    {{ field.label }}
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- Multi-Category Selection -->
          <div class="filter-group">
            <label class="filter-label">
              <i class="fas fa-tags"></i>
              Categories
            </label>
            <div class="categories-grid">
              <label 
                class="category-chip" 
                *ngFor="let category of availableCategories"
                [class.selected]="isCategorySelected(category)">
                <input 
                  type="checkbox" 
                  [checked]="isCategorySelected(category)"
                  (change)="toggleCategory(category)"
                  [attr.aria-label]="'Filter by ' + category">
                <span class="category-name">{{ category }}</span>
                <i class="fas fa-check check-icon"></i>
              </label>
            </div>
          </div>

          <!-- Date Range -->
          <div class="filter-group">
            <label class="filter-label">
              <i class="fas fa-calendar"></i>
              Date Range
            </label>
            <div class="date-range">
              <div class="date-input-group">
                <label for="date-from" class="date-label">From:</label>
                <input 
                  id="date-from"
                  type="date" 
                  class="filter-input date-input"
                  [(ngModel)]="filters.dateFrom"
                  (change)="onFiltersChange()">
              </div>
              <div class="date-input-group">
                <label for="date-to" class="date-label">To:</label>
                <input 
                  id="date-to"
                  type="date" 
                  class="filter-input date-input"
                  [(ngModel)]="filters.dateTo"
                  (change)="onFiltersChange()">
              </div>
            </div>
          </div>

          <!-- Sorting Options -->
          <div class="filter-group">
            <label class="filter-label">
              <i class="fas fa-sort"></i>
              Sorting
            </label>
            <div class="sort-options">
              <select 
                class="filter-select"
                [(ngModel)]="filters.sortBy"
                (change)="onFiltersChange()">
                <option value="created_at">Date Created</option>
                <option value="updated_at">Date Updated</option>
                <option value="name">Name</option>
              </select>
              
              <div class="sort-order">
                <label class="radio-label">
                  <input 
                    type="radio" 
                    name="sortOrder" 
                    value="DESC"
                    [(ngModel)]="filters.sortOrder"
                    (change)="onFiltersChange()">
                  <span class="radio-mark"></span>
                  Newest First
                </label>
                <label class="radio-label">
                  <input 
                    type="radio" 
                    name="sortOrder" 
                    value="ASC"
                    [(ngModel)]="filters.sortOrder"
                    (change)="onFiltersChange()">
                  <span class="radio-mark"></span>
                  Oldest First
                </label>
              </div>
            </div>
          </div>

          <!-- Pagination Settings -->
          <div class="filter-group">
            <label class="filter-label">
              <i class="fas fa-list"></i>
              Results per Page
            </label>
            <select 
              class="filter-select"
              [(ngModel)]="filters.pageSize"
              (change)="onFiltersChange()">
              <option [ngValue]="6">6 per page</option>
              <option [ngValue]="12">12 per page</option>
              <option [ngValue]="24">24 per page</option>
              <option [ngValue]="48">48 per page</option>
              <option [ngValue]="100">100 per page</option>
            </select>
          </div>
        </div>

        <!-- Filter Actions -->
        <div class="filter-actions">
          <button 
            class="btn btn-secondary"
            (click)="resetFilters()"
            [disabled]="getActiveFiltersCount() === 0">
            <i class="fas fa-undo"></i>
            Reset Filters
          </button>
          
          <div class="filter-summary">
            <span class="summary-text">
              {{ getActiveFiltersCount() }} filter(s) active
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./advanced-filters.component.scss']
})
export class AdvancedFiltersComponent implements OnInit {
  @Input() availableCategories: string[] = [];
  @Output() filtersChanged = new EventEmitter<AdvancedSearchParams>();

  isExpanded = false;

  filters: AdvancedSearchParams = {
    query: '',
    categories: [],
    dateFrom: '',
    dateTo: '',
    sortBy: 'created_at',
    sortOrder: 'DESC',
    page: 1,
    pageSize: 12,
    exactMatch: false,
    searchFields: ['name', 'description']
  };

  availableSearchFields = [
    { value: 'name', label: 'Name' },
    { value: 'description', label: 'Description' }
  ];

  ngOnInit() {
    // Initialize with default filters
    this.onFiltersChange();
  }

  toggleFilters() {
    this.isExpanded = !this.isExpanded;
  }

  onFiltersChange() {
    // Reset page to 1 when filters change
    this.filters.page = 1;
    this.filtersChanged.emit({ ...this.filters });
  }

  isCategorySelected(category: string): boolean {
    return this.filters.categories?.includes(category) || false;
  }

  toggleCategory(category: string) {
    if (!this.filters.categories) {
      this.filters.categories = [];
    }
    
    const index = this.filters.categories.indexOf(category);
    if (index > -1) {
      this.filters.categories.splice(index, 1);
    } else {
      this.filters.categories.push(category);
    }
    
    this.onFiltersChange();
  }

  isFieldSelected(field: string): boolean {
    return this.filters.searchFields?.includes(field) || false;
  }

  toggleSearchField(field: string) {
    if (!this.filters.searchFields) {
      this.filters.searchFields = [];
    }
    
    const index = this.filters.searchFields.indexOf(field);
    if (index > -1) {
      this.filters.searchFields.splice(index, 1);
    } else {
      this.filters.searchFields.push(field);
    }
    
    // Ensure at least one field is selected
    if (this.filters.searchFields.length === 0) {
      this.filters.searchFields = ['name'];
    }
    
    this.onFiltersChange();
  }

  getActiveFiltersCount(): number {
    let count = 0;
    
    if (this.filters.query) count++;
    if (this.filters.categories && this.filters.categories.length > 0) count++;
    if (this.filters.dateFrom) count++;
    if (this.filters.dateTo) count++;
    if (this.filters.exactMatch) count++;
    if (this.filters.sortBy !== 'created_at' || this.filters.sortOrder !== 'DESC') count++;
    if (this.filters.pageSize !== 12) count++;
    
    return count;
  }

  resetFilters() {
    this.filters = {
      query: '',
      categories: [],
      dateFrom: '',
      dateTo: '',
      sortBy: 'created_at',
      sortOrder: 'DESC',
      page: 1,
      pageSize: 12,
      exactMatch: false,
      searchFields: ['name', 'description']
    };
    
    this.onFiltersChange();
  }
}
