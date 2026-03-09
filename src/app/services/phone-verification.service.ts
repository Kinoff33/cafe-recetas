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

  sendToken(phoneNumber: string): Observable<unknown> {
    if (environment.demoMode) {
      return of({ ok: true, message: 'Demo mode: token simulado enviado', phoneNumber }).pipe(delay(600));
    }

    const payload: SendPhoneTokenRequest = { phoneNumber };
    return this.http.post(this.baseUrl, payload);
  }

  verifyToken(phoneNumber: string, token: string): Observable<unknown> {
    if (environment.demoMode) {
      return of({ ok: true, message: 'Demo mode: token validado', phoneNumber, token }).pipe(delay(500));
    }

    const payload: VerifyPhoneTokenRequest = { phoneNumber, token };
    return this.http.post(`${this.baseUrl}/verify`, payload);
  }
}
