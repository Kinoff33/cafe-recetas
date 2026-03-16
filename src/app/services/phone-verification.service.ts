import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';
import { environment } from '../../environments/environment';

interface SendPhoneTokenRequest {
  phoneNumber: string;
}

interface VerifyPhoneTokenRequest {
  phoneNumber: string;
  token: string;
}

@Injectable({
  providedIn: 'root',
})
export class PhoneVerificationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://taxi-driver-api.azurewebsites.net/api/phoneverifications';

  sendToken(phoneNumber: string): Observable<string> {
    if (environment.demoMode) {
      return of(`Demo mode: token simulado enviado a ${phoneNumber}`).pipe(delay(600));
    }

    const payload: SendPhoneTokenRequest = { phoneNumber };
    return this.http.post(this.baseUrl, payload, { responseType: 'text' });
  }

  verifyToken(phoneNumber: string, token: string): Observable<string> {
    if (environment.demoMode) {
      return of(`Demo mode: token ${token} validado para ${phoneNumber}`).pipe(delay(500));
    }

    const payload: VerifyPhoneTokenRequest = { phoneNumber, token };
    return this.http.post(`${this.baseUrl}/verify`, payload, { responseType: 'text' });
  }
}
