import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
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
import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { firstValueFrom, timeout } from 'rxjs';
import { RegistrationStateService } from '../services/registration-state.service';
import { CloudinaryService } from '../services/cloudinary.service';
import { AccountsService, CreateAccountPayload } from '../services/accounts.service';
import { SessionStorageService } from '../services/session-storage.service';
import { PushNotificationsService } from '../services/push-notifications.service';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-register-profile',
  templateUrl: './register-profile.page.html',
  styleUrls: ['./register-profile.page.scss'],
  standalone: true,
  imports: [IonContent, IonImg, IonItem, IonLabel, IonInput, IonButton, CommonModule, ReactiveFormsModule],
})
export class RegisterProfilePage implements OnInit {
  @ViewChild('profileFileInput') private profileFileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('licenseFileInput') private licenseFileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('vehicleReviewFileInput') private vehicleReviewFileInput?: ElementRef<HTMLInputElement>;

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);
  private readonly registrationState = inject(RegistrationStateService);
  private readonly cloudinaryService = inject(CloudinaryService);
  private readonly accountsService = inject(AccountsService);
  private readonly sessionStorageService = inject(SessionStorageService);
  private readonly pushNotificationsService = inject(PushNotificationsService);

  private readonly lettersPattern = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
  private readonly strongPasswordPattern = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

  isSaving = false;
  profileImageDataUrl = '';
  licenseImageDataUrl = '';
  vehicleReviewImageDataUrl = '';
  readonly imagePlaceholder = 'assets/icon/favicon.png';

  readonly form = this.fb.group({
    names: ['', [Validators.required, Validators.pattern(this.lettersPattern)]],
    surnames: ['', [Validators.required, Validators.pattern(this.lettersPattern)]],
    address: ['', [Validators.required, Validators.minLength(10)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.pattern(this.strongPasswordPattern)]],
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

  get namesControl() {
    return this.form.get('names')!;
  }

  get surnamesControl() {
    return this.form.get('surnames')!;
  }

  get addressControl() {
    return this.form.get('address')!;
  }

  get emailControl() {
    return this.form.get('email')!;
  }

  get passwordControl() {
    return this.form.get('password')!;
  }

  get confirmPasswordControl() {
    return this.form.get('confirmPassword')!;
  }

  get namesInvalid(): boolean {
    return this.namesControl.invalid && this.namesControl.touched;
  }

  get surnamesInvalid(): boolean {
    return this.surnamesControl.invalid && this.surnamesControl.touched;
  }

  get addressInvalid(): boolean {
    return this.addressControl.invalid && this.addressControl.touched;
  }

  get emailInvalid(): boolean {
    return this.emailControl.invalid && this.emailControl.touched;
  }

  get passwordInvalid(): boolean {
    return this.passwordControl.invalid && this.passwordControl.touched;
  }

  get confirmPasswordInvalid(): boolean {
    return this.confirmPasswordControl.invalid && this.confirmPasswordControl.touched;
  }

  get profileImageSrc(): string {
    return this.profileImageDataUrl || this.imagePlaceholder;
  }

  get licenseImageSrc(): string {
    return this.licenseImageDataUrl || this.imagePlaceholder;
  }

  get vehicleReviewImageSrc(): string {
    return this.vehicleReviewImageDataUrl || this.imagePlaceholder;
  }

  get hasProfileImage(): boolean {
    return !!this.profileImageDataUrl;
  }

  get hasLicenseImage(): boolean {
    return !!this.licenseImageDataUrl;
  }

  get hasVehicleReviewImage(): boolean {
    return !!this.vehicleReviewImageDataUrl;
  }

  get isWeb(): boolean {
    return Capacitor.getPlatform() === 'web';
  }

  get namesErrorMessage(): string {
    return this.namesControl.errors?.['required'] ? 'El nombre es requerido' : 'El nombre solo debe contener letras';
  }

  get surnamesErrorMessage(): string {
    return this.surnamesControl.errors?.['required']
      ? 'Los apellidos son requeridos'
      : 'Los apellidos solo deben contener letras';
  }

  get addressErrorMessage(): string {
    return this.addressControl.errors?.['required']
      ? 'La direccion exacta es requerida'
      : 'La direccion debe ser mas especifica';
  }

  get emailErrorMessage(): string {
    return this.emailControl.errors?.['required'] ? 'El correo electronico es requerido' : 'Correo electronico invalido';
  }

  get passwordErrorMessage(): string {
    return 'La contrasena debe tener al menos 8 caracteres, una mayuscula y un numero';
  }

  get confirmPasswordErrorMessage(): string {
    return 'La confirmacion de contrasena es requerida';
  }

  onLettersInput(field: 'names' | 'surnames', event: Event): void {
    const customEvent = event as CustomEvent<{ value?: string | null }>;
    const rawValue = customEvent.detail?.value ?? (event.target as HTMLInputElement | null)?.value ?? '';
    const sanitizedValue = rawValue.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '');
    const control = field === 'names' ? this.namesControl : this.surnamesControl;
    control.setValue(sanitizedValue, { emitEvent: false });
  }

  async onChangePhoto(type: 'profile' | 'license' | 'vehicleReview'): Promise<void> {
    if (this.isWeb) {
      this.openWebFilePicker(type);
      return;
    }

    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        source: CameraSource.Prompt,
        resultType: CameraResultType.DataUrl,
      });

      if (photo.dataUrl) {
        this.setImage(type, photo.dataUrl);
      }
    } catch {
      await this.presentToast('No se pudo seleccionar la imagen', 'danger');
    }
  }

  async onWebFileSelected(event: Event, type: 'profile' | 'license' | 'vehicleReview'): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];

    if (!file) {
      return;
    }

    try {
      const dataUrl = await this.fileToDataUrl(file);
      this.setImage(type, dataUrl);
    } catch {
      await this.presentToast('No se pudo cargar la imagen seleccionada', 'danger');
    } finally {
      if (input) {
        input.value = '';
      }
    }
  }

  async onFinishRegister(): Promise<void> {
    if (!environment.demoMode && !this.cloudinaryService.hasValidConfig()) {
      await this.presentToast('Configure Cloudinary en environment.ts antes de continuar', 'warning');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.presentToast('Complete todos los campos correctamente', 'warning');
      return;
    }

    if (this.passwordControl.value !== this.confirmPasswordControl.value) {
      await this.presentToast('Las contrasenas no coinciden', 'warning');
      return;
    }

    if (!this.profileImageDataUrl) {
      await this.presentToast('Falta la foto de perfil', 'warning');
      return;
    }

    if (!this.licenseImageDataUrl) {
      await this.presentToast('Falta la foto de licencia', 'warning');
      return;
    }

    if (!this.vehicleReviewImageDataUrl) {
      await this.presentToast('Falta la foto de revision vehicular', 'warning');
      return;
    }

    this.isSaving = true;

    try {
      const imageProfile = await this.uploadToCloudinary(this.profileImageDataUrl);
      const licenseUrl = await this.uploadToCloudinary(this.licenseImageDataUrl);
      const vehicleReviewUrl = await this.uploadToCloudinary(this.vehicleReviewImageDataUrl);

      const payload: CreateAccountPayload = {
        names: (this.namesControl.value ?? '').trim(),
        surnames: (this.surnamesControl.value ?? '').trim(),
        address: (this.addressControl.value ?? '').trim(),
        phoneNumber: this.registrationState.phoneNumber,
        email: (this.emailControl.value ?? '').trim(),
        password: this.passwordControl.value ?? '',
        imageProfile,
        documents: [
          { documentType: 'Licencia', url: licenseUrl },
          { documentType: 'Revision Vehicular', url: vehicleReviewUrl },
        ],
      };

      const response = await firstValueFrom(this.accountsService.createAccount(payload).pipe(timeout(15000)));
      const session = this.extractSessionFromResponse(response);

      if (!session.token || !session.userId) {
        await this.presentToast('Cuenta creada, pero la API no devolvio token o userId', 'warning');
        return;
      }

      await this.sessionStorageService.saveSession(session.token, session.userId);
      await this.pushNotificationsService.syncTokenToApi();
      this.registrationState.reset();
      await this.presentToast('Cuenta creada correctamente', 'success');
      await this.router.navigateByUrl('/tabs/home');
    } catch (error) {
      const errorMessage = this.extractApiError(error, 'No se pudo completar el registro');
      await this.presentToast(errorMessage, 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  private setImage(type: 'profile' | 'license' | 'vehicleReview', dataUrl: string): void {
    if (type === 'profile') {
      this.profileImageDataUrl = dataUrl;
      return;
    }

    if (type === 'license') {
      this.licenseImageDataUrl = dataUrl;
      return;
    }

    this.vehicleReviewImageDataUrl = dataUrl;
  }

  private openWebFilePicker(type: 'profile' | 'license' | 'vehicleReview'): void {
    const input =
      type === 'profile'
        ? this.profileFileInput?.nativeElement
        : type === 'license'
          ? this.licenseFileInput?.nativeElement
          : this.vehicleReviewFileInput?.nativeElement;

    input?.click();
  }

  private fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
          return;
        }

        reject(new Error('No se pudo convertir la imagen'));
      };

      reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer la imagen'));
      reader.readAsDataURL(file);
    });
  }

  private async uploadToCloudinary(imageDataUrl: string): Promise<string> {
    const uploadResponse = await firstValueFrom(this.cloudinaryService.uploadImage(imageDataUrl).pipe(timeout(20000)));
    return uploadResponse.secure_url;
  }

  private extractSessionFromResponse(response: unknown): { token: string; userId: string } {
    const data = response as Record<string, any>;
    const source = (data['data'] as Record<string, any>) ?? data;
    const token = source['token'] ?? source['accessToken'] ?? source['jwt'] ?? '';
    const user = source['user'] as Record<string, any> | undefined;
    const userId = source['userId'] ?? source['id'] ?? source['accountId'] ?? user?.['id'] ?? user?.['_id'] ?? '';

    return { token: String(token), userId: String(userId) };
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
        return 'Sin respuesta del servidor. Revise su conexion.';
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
