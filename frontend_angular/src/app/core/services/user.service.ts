import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { User, PaginatedResponse } from '../models/index';

export interface UpdateUserRoleRequest {
  roles: string[];
}

type UsersApiResponse = User[] | PaginatedResponse<User>;

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Normaliser les données utilisateur pour s'assurer que roles est toujours un tableau
  private normalizeUser(user: any): User {
    return {
      ...user,
      roles: Array.isArray(user.roles) ? user.roles : []
    };
  }

  private normalizeUsers(users: any[]): User[] {
    if (!Array.isArray(users)) {
      return [];
    }
    return users.map(user => this.normalizeUser(user));
  }

  // Obtenir tous les utilisateurs
  getUsers(): Observable<User[]> {
    return this.http.get<UsersApiResponse>(`${this.API_URL}/users`)
      .pipe(map((response) => {
        if (Array.isArray(response)) {
          return this.normalizeUsers(response);
        }

        return this.normalizeUsers(response?.data ?? []);
      }));
  }

  // Obtenir un utilisateur par ID
  getUserById(id: number): Observable<User> {
    return this.http.get<any>(`${this.API_URL}/users/${id}`)
      .pipe(map(user => this.normalizeUser(user)));
  }

  // Mettre à jour les rôles d'un utilisateur
  updateUserRole(userId: number, roles: string[]): Observable<User> {
    return this.http.put<any>(`${this.API_URL}/users/${userId}/role`, { roles })
      .pipe(map(user => this.normalizeUser(user)));
  }

  // Promouvoir un utilisateur en admin
  promoteToAdmin(email: string): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/promote/${email}`, {});
  }

  // Supprimer un utilisateur
  deleteUser(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/users/${userId}`);
  }
}
