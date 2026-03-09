import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SessionStorageService {
  private readonly tokenKey = 'auth_token';
  private readonly userIdKey = 'auth_user_id';
  private readonly secret = 'cafe-recetas-session-key';

  async saveSession(token: string, userId: string): Promise<void> {
    localStorage.setItem(this.tokenKey, this.encrypt(token));
    localStorage.setItem(this.userIdKey, this.encrypt(userId));
  }

  private encrypt(value: string): string {
    const mixed = value
      .split('')
      .map((char, index) => String.fromCharCode(char.charCodeAt(0) ^ this.secret.charCodeAt(index % this.secret.length)))
      .join('');

    return btoa(mixed);
  }
}
