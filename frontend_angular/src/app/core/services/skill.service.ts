import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Skill, UserSkill, TeamSkill, SkillGap, ApiResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SkillService {
  private readonly API_URL = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Skills CRUD
  getSkills(): Observable<ApiResponse<Skill[]>> {
    return this.http.get<ApiResponse<Skill[]>>(`${this.API_URL}/skills`);
  }

  getSkill(id: number): Observable<ApiResponse<Skill>> {
    return this.http.get<ApiResponse<Skill>>(`${this.API_URL}/skills/${id}`);
  }

  createSkill(skill: Partial<Skill>): Observable<ApiResponse<Skill>> {
    return this.http.post<ApiResponse<Skill>>(`${this.API_URL}/skills`, skill);
  }

  updateSkill(id: number, skill: Partial<Skill>): Observable<ApiResponse<Skill>> {
    return this.http.put<ApiResponse<Skill>>(`${this.API_URL}/skills/${id}`, skill);
  }

  deleteSkill(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.API_URL}/skills/${id}`);
  }

  // User Skills
  getUserSkills(userId?: number): Observable<ApiResponse<UserSkill[]>> {
    const url = userId ? `${this.API_URL}/user-skills?user_id=${userId}` : `${this.API_URL}/user-skills`;
    return this.http.get<ApiResponse<UserSkill[]>>(url);
  }

  createUserSkill(userSkill: Partial<UserSkill>): Observable<ApiResponse<UserSkill>> {
    return this.http.post<ApiResponse<UserSkill>>(`${this.API_URL}/user-skills`, userSkill);
  }

  updateUserSkill(id: number, userSkill: Partial<UserSkill>): Observable<ApiResponse<UserSkill>> {
    return this.http.put<ApiResponse<UserSkill>>(`${this.API_URL}/user-skills/${id}`, userSkill);
  }

  deleteUserSkill(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.API_URL}/user-skills/${id}`);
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
  getSkillGaps(): Observable<ApiResponse<SkillGap[]>> {
    return this.http.get<ApiResponse<SkillGap[]>>(`${this.API_URL}/user-skills/gaps`);
  }
}
