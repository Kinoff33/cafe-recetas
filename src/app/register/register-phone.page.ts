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
    phoneNumber: ['', [Validators.required]],
  });

  c(name: 'phoneNumber') {
    return this.form.get(name)!;
  }

  isInvalid(name: 'phoneNumber') {
    const control = this.c(name);
    return control.invalid && control.touched;
  }

  async onSendToken(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.presentToast('Ingrese un numero de telefono valido', 'warning');
      return;
    }

    const rawPhone = this.c('phoneNumber').value ?? '';
    const phoneNumber = this.normalizePhoneNumber(rawPhone);
    if (!this.isE164Phone(phoneNumber)) {
      await this.presentToast('Use formato internacional. Ejemplo: +50499990000', 'warning');
      return;
    }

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
    const cleaned = phoneNumber.replace(/[\s-]/g, '');
    if (cleaned.startsWith('+')) {
      return cleaned;
    }

    if (/^[0-9]{8}$/.test(cleaned)) {
      return `+504${cleaned}`;
    }

    if (/^[0-9]{11,15}$/.test(cleaned)) {
      return `+${cleaned}`;
    }

    return cleaned;
  }

  private isE164Phone(phoneNumber: string): boolean {
    return /^\+[1-9][0-9]{7,14}$/.test(phoneNumber);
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
