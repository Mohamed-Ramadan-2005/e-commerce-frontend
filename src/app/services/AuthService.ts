import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  token: string;
}

export interface UserInfo {
  username: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private baseUrl = '/users';
  private TOKEN_KEY = 'auth_token';

  isLoggedIn = signal<boolean>(false);
  currentUser = signal<UserInfo | null>(null);

  constructor(private http: HttpClient) {
    this.checkInitialAuthState();
  }

  private checkInitialAuthState(): void {
    const token = this.getToken();
    if (token && !this.isTokenExpired(token)) {
      const decoded = this.decodeToken(token);
      const username = decoded?.sub || decoded?.username || 'User';
      const role = this.extractRole(decoded);
      this.currentUser.set({ username, role });
      this.isLoggedIn.set(true);
    } else {
      this.clearStorage();
    }
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, credentials).pipe(
      tap((res) => {
        if (res && res.token) {
          this.saveToken(res.token);
          const decoded = this.decodeToken(res.token);
          const username = decoded?.sub || decoded?.username || credentials.username;
          const role = this.extractRole(decoded);
          this.currentUser.set({ username, role });
          this.isLoggedIn.set(true);
        }
      })
    );
  }

  register(userData: RegisterRequest): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, userData);
  }

  logout(): void {
    this.clearStorage();
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private saveToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private clearStorage(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  isAdmin(): boolean {
    const user = this.currentUser();
    if (!user) return false;
    const roleUpper = (user.role || '').toUpperCase();
    const usernameUpper = (user.username || '').toUpperCase();
    return roleUpper === 'ADMIN' || roleUpper === 'ROLE_ADMIN' || usernameUpper === 'ADMIN';
  }

  private decodeToken(token: string): any {
    try {
      const payloadBase64 = token.split('.')[1];
      const decodedJson = atob(payloadBase64);
      return JSON.parse(decodedJson);
    } catch (e) {
      console.error('Error decoding JWT token:', e);
      return null;
    }
  }

  private isTokenExpired(token: string): boolean {
    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) return false;
    const expirationDate = new Date(0);
    expirationDate.setUTCSeconds(decoded.exp);
    return expirationDate < new Date();
  }

  private extractRole(decoded: any): string {
    if (!decoded) return 'USER';
    if (decoded.sub && decoded.sub.toLowerCase() === 'admin') return 'ADMIN';
    if (decoded.username && decoded.username.toLowerCase() === 'admin') return 'ADMIN';
    if (decoded.role) return decoded.role;
    if (decoded.roles && Array.isArray(decoded.roles)) return decoded.roles[0];
    if (decoded.authorities && Array.isArray(decoded.authorities)) {
      return decoded.authorities[0]?.authority || decoded.authorities[0] || 'USER';
    }
    return 'USER';
  }
}
