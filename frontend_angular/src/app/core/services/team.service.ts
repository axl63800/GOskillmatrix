import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Team, User, ApiResponse } from '../models';

export interface TeamSkillInput {
  skillId: number;
  requiredLevel: number;
  requiredCount: number;
}

export interface TeamCreateUpdateInput {
  name: string;
  managerId: number;
  description?: string;
  skills: TeamSkillInput[];
  memberIds: number[];
}

@Injectable({
  providedIn: 'root'
})
export class TeamService {
  private readonly API_URL = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getTeams(): Observable<ApiResponse<Team[]>> {
    return this.http.get<ApiResponse<Team[]>>(`${this.API_URL}/teams`);
  }

  getTeam(id: number): Observable<ApiResponse<Team>> {
    return this.http.get<ApiResponse<Team>>(`${this.API_URL}/teams/${id}`);
  }

  createTeam(team: TeamCreateUpdateInput): Observable<ApiResponse<Team>> {
    return this.http.post<ApiResponse<Team>>(`${this.API_URL}/teams`, team);
  }

  updateTeam(id: number, team: TeamCreateUpdateInput): Observable<ApiResponse<Team>> {
    return this.http.put<ApiResponse<Team>>(`${this.API_URL}/teams/${id}`, team);
  }

  deleteTeam(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.API_URL}/teams/${id}`);
  }

  // Team members
  getTeamMembers(teamId: number): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(`${this.API_URL}/teams/${teamId}/members`);
  }

  addTeamMember(teamId: number, userId: number): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.API_URL}/teams/${teamId}/members`, { userId });
  }

  removeTeamMember(teamId: number, userId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.API_URL}/teams/${teamId}/members/${userId}`);
  }

  // Team skills
  getTeamSkills(teamId: number): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.API_URL}/teams/${teamId}/skills`);
  }

  // Team skill gaps analysis
  getTeamSkillGaps(teamId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/teams/${teamId}/skill-gaps`);
  }

  // Assign members to team
  assignMembersToTeam(teamId: number, memberIds: number[]): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.API_URL}/teams/${teamId}/assign-members`, { memberIds });
  }
}
