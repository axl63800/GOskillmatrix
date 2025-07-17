import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Team, User, ApiResponse } from '../models';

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

  createTeam(team: Partial<Team>): Observable<ApiResponse<Team>> {
    return this.http.post<ApiResponse<Team>>(`${this.API_URL}/teams`, team);
  }

  updateTeam(id: number, team: Partial<Team>): Observable<ApiResponse<Team>> {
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

  // Assign members to team
  assignMembersToTeam(teamId: number, memberIds: number[]): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.API_URL}/teams/${teamId}/assign-members`, { memberIds });
  }
}
