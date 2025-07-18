import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  ID: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserRoleRequest {
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Obtenir tous les utilisateurs
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API_URL}/users`);
  }

  // Obtenir un utilisateur par ID
  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/users/${id}`);
  }

  // Mettre à jour le rôle d'un utilisateur
  updateUserRole(userId: number, role: string): Observable<User> {
    return this.http.put<User>(`${this.API_URL}/users/${userId}/role`, { role });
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
