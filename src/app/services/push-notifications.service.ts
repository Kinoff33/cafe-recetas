import { Injectable } from '@angular/core';
import {
  PushNotifications,
  Token,
  PushNotificationSchema,
  ActionPerformed,
  PermissionStatus,
} from '@capacitor/push-notifications';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationsService {
  async init(): Promise<void> {
    if (!this.isNativePlatform()) {
      return;
    }

    const permission = await this.requestPermission();
    if (permission.receive !== 'granted') {
      console.warn('[Push] Permiso no concedido para notificaciones');
      return;
    }

    await PushNotifications.register();
    this.registerListeners();
  }

  private async requestPermission(): Promise<PermissionStatus> {
    const current = await PushNotifications.checkPermissions();

    if (current.receive === 'prompt') {
      return PushNotifications.requestPermissions();
    }

    return current;
  }

  private registerListeners(): void {
    PushNotifications.addListener('registration', (token: Token) => {
      console.log('[Push] Token:', token.value);
      // TODO: enviar token al backend cuando exista endpoint.
    });

    PushNotifications.addListener('registrationError', (error: unknown) => {
      console.error('[Push] Error de registro:', error);
    });

    PushNotifications.addListener(
      'pushNotificationReceived',
      (notification: PushNotificationSchema) => {
        console.log('[Push] Notificacion recibida:', notification);
      }
    );

    PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (action: ActionPerformed) => {
        console.log('[Push] Accion en notificacion:', action);
      }
    );
  }

  private isNativePlatform(): boolean {
    return typeof window !== 'undefined' && /android|iphone|ipad|ipod/i.test(navigator.userAgent);
  }
}
