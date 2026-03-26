import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, LoadingController, ToastController } from '@ionic/angular';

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

  readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    identity: ['', [Validators.required, Validators.minLength(6)]],
    phone: ['', [Validators.required, Validators.minLength(8)]],
    email: ['', [Validators.required, Validators.email]],
  });

  ngOnInit(): void {
    this.form.patchValue({
      fullName: 'Christian Sanchez',
      identity: '0501199700232',
      phone: '32323232',
      email: 'abdgfx@gmail.com',
    });
  }

  get fullNameControl() {
    return this.form.get('fullName')!;
  }

  get identityControl() {
    return this.form.get('identity')!;
  }

  get phoneControl() {
    return this.form.get('phone')!;
  }

  get emailControl() {
    return this.form.get('email')!;
  }

  get fullNameInvalid(): boolean {
    return this.fullNameControl.invalid && this.fullNameControl.touched;
  }

  get identityInvalid(): boolean {
    return this.identityControl.invalid && this.identityControl.touched;
  }

  get phoneInvalid(): boolean {
    return this.phoneControl.invalid && this.phoneControl.touched;
  }

  get emailInvalid(): boolean {
    return this.emailControl.invalid && this.emailControl.touched;
  }

  get fullNameErrorMessage(): string {
    return this.fullNameControl.errors?.['required'] ? 'El nombre es obligatorio' : 'Minimo 3 caracteres';
  }

  get identityErrorMessage(): string {
    return this.identityControl.errors?.['required'] ? 'La identidad es obligatoria' : 'Minimo 6 caracteres';
  }

  get phoneErrorMessage(): string {
    return this.phoneControl.errors?.['required'] ? 'El telefono es obligatorio' : 'Minimo 8 caracteres';
  }

  get emailErrorMessage(): string {
    return this.emailControl.errors?.['required'] ? 'El correo es obligatorio' : 'Correo invalido';
  }

  async onSave(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.presentToast('Por favor, corrige los campos marcados en rojo', 'warning');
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
      await this.presentToast('Perfil guardado', 'success');
    }, 1700);
  }

  async onLogout(): Promise<void> {
    await this.presentToast('Sesion cerrada', 'medium');
    await this.router.navigateByUrl('/login');
  }

  private async presentToast(message: string, color: 'success' | 'warning' | 'medium'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 1800,
      position: 'top',
      color,
    });
    await toast.present();
  }
}
