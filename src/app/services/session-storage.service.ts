import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root',
})
export class SessionStorageService {
  private readonly tokenKey = 'auth_token';
  private readonly userIdKey = 'auth_user_id';
  private readonly fcmTokenKey = 'fcm_token';
  private readonly imageProfileKey = 'imageProfile';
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
    await Preferences.remove({ key: this.fcmTokenKey });
    await Preferences.remove({ key: this.imageProfileKey });
  }

  async saveFcmToken(token: string): Promise<void> {
    await Preferences.set({ key: this.fcmTokenKey, value: token });
  }

  async getFcmToken(): Promise<string> {
    const { value } = await Preferences.get({ key: this.fcmTokenKey });
    return value ?? '';
  }

  async saveImageProfile(imageProfile: string): Promise<void> {
    await Preferences.set({ key: this.imageProfileKey, value: imageProfile });
  }

  async getImageProfile(): Promise<string> {
    const { value } = await Preferences.get({ key: this.imageProfileKey });
    return value ?? '';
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
