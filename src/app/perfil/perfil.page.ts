import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, LoadingController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule],
})
export class PerfilPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly loadingCtrl = inject(LoadingController);
  private readonly toastCtrl = inject(ToastController);
  private readonly router = inject(Router);

  isLoading = false;

  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    identity: ['', [Validators.required, Validators.minLength(6)]],
    phone: ['', [Validators.required, Validators.minLength(8)]],
    email: ['', [Validators.required, Validators.email]],
  });

  ngOnInit() {
    // Datos simulados (puedes cambiarlos)
    this.form.patchValue({
      fullName: 'Christian Sánchez',
      identity: '0501199700232',
      phone: '32323232',
      email: 'abdgfx@gmail.com',
    });
  }

  c(name: 'fullName' | 'identity' | 'phone' | 'email') {
    return this.form.get(name)!;
  }

  isInvalid(name: 'fullName' | 'identity' | 'phone' | 'email') {
    const control = this.c(name);
    return control.invalid && control.touched;
  }

  async onSave() {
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
      message: 'Actualizando datos de conductor...',
      backdropDismiss: false,
    });
    await loading.present();

    setTimeout(async () => {
      await loading.dismiss();
      this.isLoading = false;

      const toast = await this.toastCtrl.create({
        message: 'Perfil Guardado',
        duration: 1800,
        position: 'top',
        color: 'success',
      });
      await toast.present();
    }, 1700);
  }

  async onLogout() {
    const toast = await this.toastCtrl.create({
      message: 'Sesión cerrada',
      duration: 1500,
      position: 'top',
      color: 'medium',
    });
    await toast.present();

    this.router.navigateByUrl('/login');
  }
}
