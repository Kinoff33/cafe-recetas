import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class RegistrationStateService {
  phoneNumber = '';
  isPhoneVerified = false;

  reset(): void {
    this.phoneNumber = '';
    this.isPhoneVerified = false;
  }
}
