import { Component, inject } from '@angular/core';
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
  selector: 'app-register-phone',
  templateUrl: './register-phone.page.html',
  styleUrls: ['./register-phone.page.scss'],
  standalone: true,
  imports: [IonContent, IonItem, IonLabel, IonInput, IonButton, CommonModule, ReactiveFormsModule],
})
export class RegisterPhonePage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);
  private readonly phoneVerificationService = inject(PhoneVerificationService);
  private readonly registrationState = inject(RegistrationStateService);

  isSending = false;

  readonly form = this.fb.group({
    phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{8}$/)]],
  });

  get phoneNumberControl() {
    return this.form.get('phoneNumber')!;
  }

  get phoneNumberInvalid(): boolean {
    return this.phoneNumberControl.invalid && this.phoneNumberControl.touched;
  }

  get phoneNumberErrorMessage(): string {
    return this.phoneNumberControl.errors?.['required']
      ? 'El numero de telefono es requerido'
      : 'Formato de numero invalido';
  }

  onPhoneInput(event: Event): void {
    const customEvent = event as CustomEvent<{ value?: string | null }>;
    const rawValue = customEvent.detail?.value ?? (event.target as HTMLInputElement | null)?.value ?? '';
    const numericValue = rawValue.replace(/\D/g, '').slice(0, 8);
    this.phoneNumberControl.setValue(numericValue, { emitEvent: false });
  }

  async onSendToken(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.presentToast('Ingrese un numero de telefono valido', 'warning');
      return;
    }

    const rawPhone = this.phoneNumberControl.value ?? '';
    const phoneNumber = this.normalizePhoneNumber(rawPhone);

    this.isSending = true;

    try {
      await firstValueFrom(this.phoneVerificationService.sendToken(phoneNumber).pipe(timeout(12000)));
      this.registrationState.phoneNumber = phoneNumber;
      this.registrationState.isPhoneVerified = false;
      await this.presentToast('Token enviado por SMS correctamente', 'success');
      await this.router.navigateByUrl('/registro/token');
    } catch (error) {
      const errorMessage = this.extractApiError(error, 'No se pudo enviar el token. Intente de nuevo');
      const displayError = errorMessage.includes('Timeout has occurred')
        ? 'Sin respuesta del servidor. Revise internet en el emulador.'
        : errorMessage;
      await this.presentToast(displayError, 'danger');
    } finally {
      this.isSending = false;
    }
  }

  private normalizePhoneNumber(phoneNumber: string): string {
    const cleaned = phoneNumber.replace(/\D/g, '');
    return `+504${cleaned}`;
  }

  private extractApiError(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (typeof error.error === 'string' && error.error.trim()) {
        return error.error;
      }
      if (error.message) {
        return error.message;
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
