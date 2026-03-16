import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root',
})
export class SessionStorageService {
  private readonly tokenKey = 'auth_token';
  private readonly userIdKey = 'auth_user_id';
  private readonly secret = 'cafe-recetas-session-key';

  async saveSession(token: string, userId: string): Promise<void> {
    await Preferences.set({ key: this.tokenKey, value: this.encrypt(token) });
    await Preferences.set({ key: this.userIdKey, value: this.encrypt(userId) });
  }

  async getToken(): Promise<string> {
    const { value } = await Preferences.get({ key: this.tokenKey });
    return value ? this.decrypt(value) : '';
  }

  async getUserId(): Promise<string> {
    const { value } = await Preferences.get({ key: this.userIdKey });
    return value ? this.decrypt(value) : '';
  }

  async hasSession(): Promise<boolean> {
    const [token, userId] = await Promise.all([this.getToken(), this.getUserId()]);
    return !!token && !!userId;
  }

  async clearSession(): Promise<void> {
    await Preferences.remove({ key: this.tokenKey });
    await Preferences.remove({ key: this.userIdKey });
  }

  private encrypt(value: string): string {
    const mixed = value
      .split('')
      .map((char, index) => String.fromCharCode(char.charCodeAt(0) ^ this.secret.charCodeAt(index % this.secret.length)))
      .join('');

    return btoa(mixed);
  }

  private decrypt(value: string): string {
    const binary = atob(value);

    return binary
      .split('')
      .map((char, index) => String.fromCharCode(char.charCodeAt(0) ^ this.secret.charCodeAt(index % this.secret.length)))
      .join('');
  }
}
