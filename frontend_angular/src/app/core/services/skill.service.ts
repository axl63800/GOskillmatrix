import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Skill, UserSkill, TeamSkill, UserSkillGap, ApiResponse } from '../models';

export interface AdvancedSearchParams {
  query?: string;
  categories?: string[];
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  pageSize?: number;
  exactMatch?: boolean;
  searchFields?: string[];
}

export interface SearchResult<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface SkillStatistics {
  total_skills: number;
  categories: { [key: string]: number };
}

@Injectable({
  providedIn: 'root'
})
export class SkillService {
  private readonly API_URL = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  private normalizeNumberParam(value?: number | string | null): number | undefined {
    if (value === undefined || value === null) {
      return undefined;
    }

    if (typeof value === 'string') {
      const parsed = parseInt(value, 10);
      return Number.isNaN(parsed) ? undefined : parsed;
    }

    return value;
  }

  // Skills CRUD
  getSkills(searchParams?: { search?: string; category?: string; sort?: string; page?: number; pageSize?: number }): Observable<Skill[] | SearchResult<Skill>> {
    let params = new HttpParams();
    
    if (searchParams) {
      if (searchParams.search) params = params.set('search', searchParams.search);
      if (searchParams.category) params = params.set('category', searchParams.category);
      if (searchParams.sort) params = params.set('sort', searchParams.sort);
      if (searchParams.page) params = params.set('page', searchParams.page.toString());
      if (searchParams.pageSize) params = params.set('pageSize', searchParams.pageSize.toString());
    }
    
    return this.http.get<Skill[] | SearchResult<Skill>>(`${this.API_URL}/skills`, { params });
  }

  // Advanced search with POST for complex queries
  searchSkillsAdvanced(searchParams: AdvancedSearchParams): Observable<SearchResult<Skill>> {
    const payload = {
      query: searchParams.query,
      categories: searchParams.categories,
      date_from: searchParams.dateFrom,
      date_to: searchParams.dateTo,
      sort_by: searchParams.sortBy,
      sort_order: searchParams.sortOrder,
      page: this.normalizeNumberParam(searchParams.page),
      page_size: this.normalizeNumberParam(searchParams.pageSize),
      exact_match: searchParams.exactMatch,
      search_fields: searchParams.searchFields
    };

    return this.http.post<SearchResult<Skill>>(`${this.API_URL}/skills/search`, payload);
  }

  // Get available categories
  getSkillCategories(): Observable<{ categories: string[] }> {
    return this.http.get<{ categories: string[] }>(`${this.API_URL}/skills/categories`);
  }

  // Get skill statistics
  getSkillStatistics(): Observable<SkillStatistics> {
    return this.http.get<SkillStatistics>(`${this.API_URL}/skills/statistics`);
  }

  getSkill(id: number): Observable<Skill> {
    return this.http.get<Skill>(`${this.API_URL}/skills/${id}`);
  }

  createSkill(skill: Partial<Skill>): Observable<Skill> {
    return this.http.post<Skill>(`${this.API_URL}/skills`, skill);
  }

  updateSkill(id: number, skill: Partial<Skill>): Observable<Skill> {
    return this.http.put<Skill>(`${this.API_URL}/skills/${id}`, skill);
  }

  deleteSkill(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/skills/${id}`);
  }

  // User Skills - My Skills (for current user)
  getMySkills(): Observable<UserSkill[]> {
    return this.http.get<UserSkill[]>(`${this.API_URL}/user-skills/me`);
  }

  updateMySkill(skillId: number, level: number, interest: number): Observable<UserSkill> {
    return this.http.put<UserSkill>(`${this.API_URL}/user-skills/me/${skillId}`, {
      level,
      interest
    });
  }

  deleteMySkill(skillId: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/user-skills/me/${skillId}`);
  }

  // Generic user skills management (for admins)
  deleteUserSkill(userSkillId: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/user-skills/${userSkillId}`);
  }

  // Team Skills
  getTeamSkills(teamId?: number): Observable<ApiResponse<TeamSkill[]>> {
    const url = teamId ? `${this.API_URL}/teams/${teamId}/skills` : `${this.API_URL}/team-skills`;
    return this.http.get<ApiResponse<TeamSkill[]>>(url);
  }

  createTeamSkill(teamSkill: Partial<TeamSkill>): Observable<ApiResponse<TeamSkill>> {
    return this.http.post<ApiResponse<TeamSkill>>(`${this.API_URL}/team-skills`, teamSkill);
  }

  updateTeamSkill(id: number, teamSkill: Partial<TeamSkill>): Observable<ApiResponse<TeamSkill>> {
    return this.http.put<ApiResponse<TeamSkill>>(`${this.API_URL}/team-skills/${id}`, teamSkill);
  }

  deleteTeamSkill(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.API_URL}/team-skills/${id}`);
  }

  // Skill Gap Analysis
  getMySkillGaps(): Observable<UserSkillGap[]> {
    return this.http.get<UserSkillGap[]>(`${this.API_URL}/user-skills/gaps`);
  }
}
