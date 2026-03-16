import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CreateAccountPayload {
  names: string;
  surnames: string;
  address: string | null;
  phoneNumber: string;
  email: string;
  password: string;
  imageProfile: string;
  documents: Array<{
    documentType: string;
    url: string;
  }>;
}

export interface CreateAccountResponse {
  token?: string;
  accessToken?: string;
  jwt?: string;
  userId?: string;
  id?: string;
  accountId?: string;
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
    accountId?: string;
    user?: {
      id?: string;
      _id?: string;
    };
  };
}

@Injectable({
  providedIn: 'root',
})
export class AccountsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://taxi-driver-api.azurewebsites.net/api/accounts';

  createAccount(payload: CreateAccountPayload): Observable<CreateAccountResponse> {
    if (environment.demoMode) {
      const safeName = payload.names?.trim().toLowerCase().replace(/\s+/g, '-') || 'user';
      return of({
        token: `demo-token-${Date.now()}`,
        userId: `demo-user-${safeName}`,
      }).pipe(delay(800));
    }

    return this.http.post<CreateAccountResponse>(this.baseUrl, payload);
  }
}
