import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';
import { environment } from '../../environments/environment';

interface CloudinaryUploadResponse {
  secure_url: string;
}

@Injectable({
  providedIn: 'root',
})
export class CloudinaryService {
  private readonly http = inject(HttpClient);

  uploadImage(dataUrl: string): Observable<CloudinaryUploadResponse> {
    if (environment.demoMode) {
      const mockId = Math.random().toString(36).slice(2);
      return of({
        secure_url: `https://res.cloudinary.com/demo/image/upload/v${Date.now()}/cafe-recetas/registro/${mockId}.jpg`,
      }).pipe(delay(450));
    }

    const { cloudName, uploadPreset, folder } = environment.cloudinary;
    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
    const file = this.dataUrlToBlob(dataUrl);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    if (folder) {
      formData.append('asset_folder', folder);
    }

    return this.http.post<CloudinaryUploadResponse>(endpoint, formData);
  }

  hasValidConfig(): boolean {
    const { cloudName, uploadPreset } = environment.cloudinary;
    return !!cloudName && !!uploadPreset;
  }

  private dataUrlToBlob(dataUrl: string): Blob {
    const [meta, base64Data] = dataUrl.split(',');
    const mimeMatch = /data:(.*?);base64/.exec(meta ?? '');
    const mimeType = mimeMatch?.[1] ?? 'image/jpeg';
    const binary = atob(base64Data ?? '');
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return new Blob([bytes], { type: mimeType });
  }
}
