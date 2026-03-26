import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, map, switchMap } from 'rxjs';
import { SessionStorageService } from '../../services/session-storage.service';

export interface LoginRequest {
  identifier: string;
  password: string;
  method: 0;
}

export interface LoginResponse {
  token?: string;
  accessToken?: string;
  jwt?: string;
  userId?: string;
  id?: string;
  user?: {
    id?: string;
    _id?: string;
  };
  data?: {
    token?: string;
    accessToken?: string;
    jwt?: string;
    userId?: string;
    id?: string;
    user?: {
      id?: string;
      _id?: string;
    };
  };
}

export interface AuthSession {
  token: string;
  userId: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly sessionStorageService = inject(SessionStorageService);
  private readonly baseUrl = 'https://taxi-driver-api.azurewebsites.net/api/auth/login';

  login(payload: LoginRequest): Observable<AuthSession> {
    return this.http.post<LoginResponse>(this.baseUrl, payload).pipe(
      map((response) => this.extractSession(response)),
      switchMap((session) =>
        from(this.sessionStorageService.saveSession(session.token, session.userId)).pipe(map(() => session)),
      ),
    );
  }

  async isAuthenticated(): Promise<boolean> {
    return this.sessionStorageService.hasSession();
  }

  private extractSession(response: LoginResponse): AuthSession {
    const source = response.data ?? response;
    const token = source.token ?? source.accessToken ?? source.jwt ?? '';
    const userId = source.userId ?? source.id ?? source.user?.id ?? source.user?._id ?? '';

    return {
      token: String(token),
      userId: String(userId),
    };
  }
}
