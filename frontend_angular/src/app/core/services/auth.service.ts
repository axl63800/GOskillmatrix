import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap, catchError, of, switchMap, map } from 'rxjs';
import { LoginRequest, RegisterRequest, LoginResponse, User } from '../models';
import { StorageCleanupService } from './storage-cleanup.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'http://localhost:8080/api';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'auth_user';

  private currentUserSubject = new BehaviorSubject<User | null>(this.getCurrentUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private storageCleanup: StorageCleanupService
  ) {
    // Nettoyer les données corrompues au démarrage
    this.storageCleanup.cleanupCorruptedUserData();
    
    // S'assurer que le currentUserSubject est correctement initialisé
    const currentUser = this.getCurrentUser();
    console.log('AuthService: Initializing with current user:', currentUser);
    this.currentUserSubject.next(currentUser);
  }

  // Normaliser les données utilisateur pour s'assurer que roles est toujours un tableau
  private normalizeUser(user: any): User {
    return {
      ...user,
      roles: Array.isArray(user.roles) ? user.roles : []
    };
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {

    return this.http.post<{token: string}>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        switchMap(response => {
          localStorage.setItem(this.TOKEN_KEY, response.token);
          // Get user info after successful login
          return this.getCurrentUserFromAPI().pipe(
            map(user => ({
              token: response.token,
              user: this.normalizeUser(user)
            }))
          );
        }),
        tap(response => {
          this.setAuthData(response.token, response.user);
          this.currentUserSubject.next(response.user);
        }),
        catchError(this.handleError.bind(this))
      );
  }

  register(registerData: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<{token: string}>(`${this.API_URL}/auth/register`, registerData)
      .pipe(
        switchMap(response => {
          localStorage.setItem(this.TOKEN_KEY, response.token);
          // Get user info after successful registration
          return this.getCurrentUserFromAPI().pipe(
            map(user => ({
              token: response.token,
              user: user
            }))
          );
        }),
        tap(response => {
          this.setAuthData(response.token, response.user);
          this.currentUserSubject.next(response.user);
        }),
        catchError(this.handleError.bind(this))
      );
  }

  private getCurrentUserFromAPI(): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/auth/me`);
  }

  private handleError(error: HttpErrorResponse): Observable<LoginResponse> {
    console.error('API Error:', error);
    
    if (error.status === 404) {
      console.warn('Backend API not found. Consider starting the backend server.');
    }
    
    throw error;
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        // Vérifier que l'utilisateur a une propriété roles valide
        if (user && (!user.roles || !Array.isArray(user.roles))) {
          console.warn('AuthService: User found but roles property is invalid, initializing with empty array');
          user.roles = [];
        }
        return user;
      } catch (error) {
        console.error('AuthService: Error parsing user from localStorage:', error);
        return null;
      }
    }
    return null;
  }

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API_URL}/users`);
  }

  // Refresh current user data from API
  refreshCurrentUser(): Observable<User> {
    console.log('AuthService: Refreshing current user from API');
    return this.getCurrentUserFromAPI().pipe(
      map(user => this.normalizeUser(user)),
      tap(user => {
        console.log('AuthService: Received updated user data:', user);
        this.setAuthData(this.getToken()!, user);
        this.currentUserSubject.next(user);
        console.log('AuthService: Updated currentUser$ subject');
      })
    );
  }

  private setAuthData(token: string, user: User): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }
}
