import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, LoadingController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';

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

  isLoading = false;

  form = this.fb.group({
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

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const toast = await this.toastCtrl.create({
        message: 'Por favor, corrige los campos marcados en rojo',
        duration: 2000,
        position: 'top',
        color: 'warning',
      });
      await toast.present();
      return;
    }

    this.isLoading = true;
    const loading = await this.loadingCtrl.create({
      message: 'Validando credenciales...',
      backdropDismiss: false,
    });
    await loading.present();

    setTimeout(async () => {
      await loading.dismiss();
      this.isLoading = false;

      const toast = await this.toastCtrl.create({
        message: '¡Bienvenido!',
        duration: 1800,
        position: 'top',
        color: 'success',
      });
      await toast.present();

      this.router.navigateByUrl('/perfil');
    }, 1700);
  }

  goToRegister(): void {
    this.router.navigateByUrl('/registro/telefono');
  }
}
