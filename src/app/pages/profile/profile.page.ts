import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonImg,
  IonInput,
  IonItem,
  IonLabel,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { firstValueFrom } from 'rxjs';
import { CloudinaryService } from '../../services/cloudinary.service';
import { SessionStorageService } from '../../services/session-storage.service';
import { UserProfile, UserService } from '../../services/user.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonImg,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
  ],
})
export class ProfilePage implements OnInit {
  @ViewChild('profileFileInput') private profileFileInput?: ElementRef<HTMLInputElement>;

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);
  private readonly sessionStorageService = inject(SessionStorageService);
  private readonly userService = inject(UserService);
  private readonly cloudinaryService = inject(CloudinaryService);

  private readonly lettersPattern = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;

  isLoading = false;
  isSaving = false;
  currentUser: UserProfile | null = null;
  profileImageDataUrl = '';
  private profileImageUpdated = false;
  readonly defaultProfileImage =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><rect width="100%25" height="100%25" fill="%23f1e2cf"/><circle cx="110" cy="82" r="42" fill="%23b98b62"/><path d="M46 190c16-34 47-52 64-52s48 18 64 52" fill="%23815a3c"/></svg>';

  readonly profileForm = this.fb.group({
    names: ['', [Validators.required, Validators.pattern(this.lettersPattern)]],
    surnames: ['', [Validators.required, Validators.pattern(this.lettersPattern)]],
    address: ['', [Validators.required, Validators.minLength(10)]],
    phoneNumber: [{ value: '', disabled: true }, [Validators.required]],
    email: [{ value: '', disabled: true }, [Validators.required]],
  });

  ngOnInit(): void {
    void this.loadProfile();
  }

  get namesControl() {
    return this.profileForm.get('names')!;
  }

  get surnamesControl() {
    return this.profileForm.get('surnames')!;
  }

  get addressControl() {
    return this.profileForm.get('address')!;
  }

  get phoneNumberControl() {
    return this.profileForm.get('phoneNumber')!;
  }

  get emailControl() {
    return this.profileForm.get('email')!;
  }

  get fullName(): string {
    const names = (this.namesControl.value ?? '').trim();
    const surnames = (this.surnamesControl.value ?? '').trim();
    return `${names} ${surnames}`.trim() || 'Usuario';
  }

  get profileImageSrc(): string {
    return this.profileImageDataUrl || this.defaultProfileImage;
  }

  get isWeb(): boolean {
    return Capacitor.getPlatform() === 'web';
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

  get saveDisabled(): boolean {
    return this.profileForm.invalid || this.isSaving || this.isLoading;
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
      ? 'La direccion es requerida'
      : 'La direccion debe ser mas especifica';
  }

  onLettersInput(field: 'names' | 'surnames', event: Event): void {
    const customEvent = event as CustomEvent<{ value?: string | null }>;
    const rawValue = customEvent.detail?.value ?? (event.target as HTMLInputElement | null)?.value ?? '';
    const sanitizedValue = rawValue.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '');
    const targetControl = field === 'names' ? this.namesControl : this.surnamesControl;
    targetControl.setValue(sanitizedValue, { emitEvent: false });
  }

  async onChangePhoto(): Promise<void> {
    if (this.isWeb) {
      this.profileFileInput?.nativeElement.click();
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
        this.profileImageDataUrl = photo.dataUrl;
        this.profileImageUpdated = true;
      }
    } catch {
      await this.presentToast('No se pudo seleccionar la imagen', 'danger');
    }
  }

  async onWebFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0];

    if (!file) {
      return;
    }

    try {
      this.profileImageDataUrl = await this.fileToDataUrl(file);
      this.profileImageUpdated = true;
    } catch {
      await this.presentToast('No se pudo cargar la imagen seleccionada', 'danger');
    } finally {
      if (input) {
        input.value = '';
      }
    }
  }

  async onSave(): Promise<void> {
    if (this.profileForm.invalid || !this.currentUser) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;

    try {
      let imageProfile = this.currentUser.imageProfile ?? '';

      if (this.profileImageUpdated && this.profileImageDataUrl) {
        const uploadResponse = await firstValueFrom(this.cloudinaryService.uploadImage(this.profileImageDataUrl));
        imageProfile = uploadResponse.secure_url;
        await this.sessionStorageService.saveImageProfile(imageProfile);
      }

      const fcmToken = await this.sessionStorageService.getFcmToken();

      const payload: UserProfile = {
        id: this.currentUser.id,
        phoneNumber: this.currentUser.phoneNumber,
        email: this.currentUser.email,
        names: (this.namesControl.value ?? '').trim(),
        surnames: (this.surnamesControl.value ?? '').trim(),
        address: (this.addressControl.value ?? '').trim(),
        imageProfile: imageProfile || null,
        fcmToken: fcmToken || null,
        fcm_token: fcmToken || null,
      };

      this.currentUser = await firstValueFrom(this.userService.updateUser(payload));
      this.profileImageUpdated = false;
      await this.presentToast('Perfil actualizado correctamente', 'success');
    } catch {
      await this.presentToast('No se pudo actualizar el perfil', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  async onLogout(): Promise<void> {
    await this.sessionStorageService.clearSession();
    await this.presentToast('Sesion cerrada', 'medium');
    await this.router.navigateByUrl('/login');
  }

  private async loadProfile(): Promise<void> {
    this.isLoading = true;

    try {
      const userId = await this.sessionStorageService.getUserId();
      if (!userId) {
        await this.router.navigateByUrl('/login');
        return;
      }

      const user = await firstValueFrom(this.userService.getUserById(Number(userId)));
      const storedImageProfile = await this.sessionStorageService.getImageProfile();
      this.currentUser = user;
      this.profileImageDataUrl = storedImageProfile || user.imageProfile || '';

      this.profileForm.patchValue({
        names: user.names ?? '',
        surnames: user.surnames ?? '',
        address: user.address ?? '',
        phoneNumber: user.phoneNumber ?? '',
        email: user.email ?? '',
      });
    } catch {
      await this.presentToast('No se pudo cargar el perfil del usuario', 'danger');
    } finally {
      this.isLoading = false;
    }
  }

  private fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
          return;
        }

        reject(new Error('No se pudo leer la imagen'));
      };

      reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer la imagen'));
      reader.readAsDataURL(file);
    });
  }

  private async presentToast(message: string, color: 'success' | 'danger' | 'medium'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      position: 'top',
      color,
    });
    await toast.present();
  }
}
