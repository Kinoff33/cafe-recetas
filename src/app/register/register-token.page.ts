import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
} from '@ionic/angular/standalone';
import { firstValueFrom, timeout } from 'rxjs';
import { PhoneVerificationService } from '../services/phone-verification.service';
import { RegistrationStateService } from '../services/registration-state.service';

@Component({
  selector: 'app-register-token',
  templateUrl: './register-token.page.html',
  styleUrls: ['./register-token.page.scss'],
  standalone: true,
  imports: [IonContent, IonItem, IonLabel, IonInput, IonButton, CommonModule, ReactiveFormsModule],
})
export class RegisterTokenPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);
  private readonly phoneVerificationService = inject(PhoneVerificationService);
  private readonly registrationState = inject(RegistrationStateService);

  phoneNumber = '';
  isVerifying = false;

  readonly form = this.fb.group({
    token: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
  });

  ngOnInit(): void {
    this.phoneNumber = this.registrationState.phoneNumber;
    if (!this.phoneNumber) {
      this.router.navigateByUrl('/registro/telefono');
    }
  }

  get tokenControl() {
    return this.form.get('token')!;
  }

  get tokenInvalid(): boolean {
    return this.tokenControl.invalid && this.tokenControl.touched;
  }

  get tokenErrorMessage(): string {
    return 'El token debe ser de 6 digitos';
  }

  onTokenInput(event: Event): void {
    const customEvent = event as CustomEvent<{ value?: string | null }>;
    const rawValue = customEvent.detail?.value ?? (event.target as HTMLInputElement | null)?.value ?? '';
    const numericValue = rawValue.replace(/\D/g, '').slice(0, 6);
    this.tokenControl.setValue(numericValue, { emitEvent: false });
  }

  async onVerifyToken(): Promise<void> {
    if (!this.phoneNumber) {
      await this.presentToast('Primero debe ingresar su numero de telefono', 'warning');
      await this.router.navigateByUrl('/registro/telefono');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.presentToast('Ingrese un token valido de 6 digitos', 'warning');
      return;
    }

    const token = this.tokenControl.value ?? '';
    this.isVerifying = true;

    try {
      await firstValueFrom(this.phoneVerificationService.verifyToken(this.phoneNumber, token).pipe(timeout(12000)));
      this.registrationState.isPhoneVerified = true;
      await this.presentToast('Telefono verificado correctamente', 'success');
      await this.router.navigateByUrl('/registro/perfil');
    } catch (error) {
      const errorMessage = this.extractApiError(error, 'Token invalido o expirado');
      await this.presentToast(errorMessage, 'danger');
    } finally {
      this.isVerifying = false;
    }
  }

  private extractApiError(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (typeof error.error === 'string' && error.error.trim()) {
        return error.error;
      }

      if (error.error?.message) {
        return String(error.error.message);
      }

      if (error.message?.includes('Timeout has occurred')) {
        return 'Sin respuesta del servidor. Revise internet en el emulador.';
      }
    }

    return fallback;
  }

  private async presentToast(message: string, color: 'success' | 'warning' | 'danger'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      position: 'top',
      color,
    });
    await toast.present();
  }
}
