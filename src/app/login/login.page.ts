import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, LoadingController, ToastController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { AuthService, LoginRequest } from '../auth/services/auth-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule],
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly loadingCtrl = inject(LoadingController);
  private readonly toastCtrl = inject(ToastController);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  isLoading = false;

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  c(name: 'email' | 'password') {
    return this.form.get(name)!;
  }

  isInvalid(name: 'email' | 'password') {
    const control = this.c(name);
    return control.invalid && control.touched;
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.presentToast('Por favor, corrige los campos marcados en rojo', 'warning');
      return;
    }

    this.isLoading = true;
    const loading = await this.loadingCtrl.create({
      message: 'Validando credenciales...',
      backdropDismiss: false,
    });
    await loading.present();

    try {
      const payload: LoginRequest = {
        identifier: (this.c('email').value ?? '').trim(),
        password: this.c('password').value ?? '',
        method: 0,
      };

      await firstValueFrom(this.authService.login(payload));
      await this.presentToast('Inicio de sesion correcto', 'success');
      await this.router.navigateByUrl('/tabs/home');
    } catch (error) {
      await this.presentToast(this.extractApiError(error), 'danger');
    } finally {
      await loading.dismiss();
      this.isLoading = false;
    }
  }

  goToRegister(): void {
    this.router.navigateByUrl('/registro/telefono');
  }

  private extractApiError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (typeof error.error === 'string' && error.error.trim()) {
        return error.error;
      }

      if (error.error?.message) {
        return String(error.error.message);
      }
    }

    return 'No se pudo iniciar sesion';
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
