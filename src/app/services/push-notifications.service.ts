import { Injectable, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  ActionPerformed,
  PermissionStatus,
  PushNotificationSchema,
  PushNotifications,
  Token,
} from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import { firstValueFrom } from 'rxjs';
import { SessionStorageService } from './session-storage.service';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationsService {
  private readonly sessionStorageService = inject(SessionStorageService);
  private readonly userService = inject(UserService);
  private listenersRegistered = false;

  async init(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    const permission = await this.requestPermission();
    if (permission.receive !== 'granted') {
      console.warn('[Push] Permiso no concedido para notificaciones');
      return;
    }

    await LocalNotifications.requestPermissions();
    this.registerListeners();
    await PushNotifications.register();
  }

  async syncTokenToApi(): Promise<void> {
    const [userId, fcmToken] = await Promise.all([
      this.sessionStorageService.getUserId(),
      this.sessionStorageService.getFcmToken(),
    ]);

    if (!userId || !fcmToken) {
      return;
    }

    try {
      await firstValueFrom(this.userService.syncFcmToken(Number(userId), fcmToken));
    } catch (error) {
      console.error('[Push] No se pudo sincronizar el token FCM con el API:', error);
    }
  }

  private async requestPermission(): Promise<PermissionStatus> {
    const current = await PushNotifications.checkPermissions();

    if (current.receive === 'prompt') {
      return PushNotifications.requestPermissions();
    }

    return current;
  }

  private registerListeners(): void {
    if (this.listenersRegistered) {
      return;
    }

    this.listenersRegistered = true;

    PushNotifications.addListener('registration', async (token: Token) => {
      console.log('[Push] Token:', token.value);
      await this.sessionStorageService.saveFcmToken(token.value);
      await this.syncTokenToApi();
    });

    PushNotifications.addListener('registrationError', (error: unknown) => {
      console.error('[Push] Error de registro:', error);
    });

    PushNotifications.addListener('pushNotificationReceived', async (notification: PushNotificationSchema) => {
      console.log('[Push] Notificacion recibida:', notification);

      await LocalNotifications.schedule({
        notifications: [
          {
            id: Date.now(),
            title: notification.title ?? 'Nueva notificacion',
            body: notification.body ?? 'Tienes una nueva notificacion',
            schedule: { at: new Date(Date.now() + 250) },
          },
        ],
      });
    });

    PushNotifications.addListener('pushNotificationActionPerformed', (action: ActionPerformed) => {
      console.log('[Push] Accion en notificacion:', action);
    });
  }
}
