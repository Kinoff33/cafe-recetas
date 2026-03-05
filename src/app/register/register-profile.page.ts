import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import {
  IonButton,
  IonContent,
  IonImg,
  IonInput,
  IonItem,
  IonLabel,
} from '@ionic/angular/standalone';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { RegistrationStateService } from '../services/registration-state.service';

@Component({
  selector: 'app-register-profile',
  templateUrl: './register-profile.page.html',
  styleUrls: ['./register-profile.page.scss'],
  standalone: true,
  imports: [IonContent, IonImg, IonItem, IonLabel, IonInput, IonButton, CommonModule, ReactiveFormsModule],
})
export class RegisterProfilePage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);
  private readonly registrationState = inject(RegistrationStateService);

  isSaving = false;
  profileImage = 'assets/icon/favicon.png';

  readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
  });

  ngOnInit(): void {
    if (!this.registrationState.phoneNumber) {
      this.router.navigateByUrl('/registro/telefono');
      return;
    }

    if (!this.registrationState.isPhoneVerified) {
      this.router.navigateByUrl('/registro/token');
    }
  }

  c(name: 'fullName' | 'email' | 'password' | 'confirmPassword') {
    return this.form.get(name)!;
  }

  isInvalid(name: 'fullName' | 'email' | 'password' | 'confirmPassword') {
    const control = this.c(name);
    return control.invalid && control.touched;
  }

  async onChangePhoto(): Promise<void> {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        source: CameraSource.Prompt,
        resultType: CameraResultType.DataUrl,
      });

      if (photo.dataUrl) {
        this.profileImage = photo.dataUrl;
      }
    } catch {
      await this.presentToast('No se pudo seleccionar la imagen', 'danger');
    }
  }

  async onFinishRegister(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.presentToast('Complete todos los campos correctamente', 'warning');
      return;
    }

    if (this.c('password').value !== this.c('confirmPassword').value) {
      await this.presentToast('Las contrasenas no coinciden', 'warning');
      return;
    }

    this.isSaving = true;
    await this.presentToast('Registro completado en Cafe Recetas', 'success');
    this.registrationState.reset();
    this.isSaving = false;
    await this.router.navigateByUrl('/login');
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
