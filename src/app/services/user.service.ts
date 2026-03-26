import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';

export interface UserProfile {
  id: number;
  phoneNumber: string;
  email: string;
  names: string;
  surnames: string;
  address: string | null;
  imageProfile: string | null;
  fcmToken: string | null;
  fcm_token?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://taxi-driver-api.azurewebsites.net/api/user';

  getUserById(userId: number): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.baseUrl}/${userId}`);
  }

  updateUser(payload: UserProfile): Observable<UserProfile> {
    return this.http.put<UserProfile>(this.baseUrl, payload);
  }

  syncFcmToken(userId: number, fcmToken: string): Observable<UserProfile> {
    return this.getUserById(userId).pipe(
      switchMap((user) =>
        this.updateUser({
          ...user,
          fcmToken,
          fcm_token: fcmToken,
        }),
      ),
    );
  }
}
