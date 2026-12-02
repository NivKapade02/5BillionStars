import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
import { upload } from '@imagekit/angular';
import { getFirebase } from './firebase-client';

export interface MediaItem { fileId: string; name: string; url: string; thumbnailUrl: string; kind: 'image' | 'video'; size?: number; }
export interface MediaPage { items: MediaItem[]; page: number; hasMore: boolean; }
interface UploadAuth { token: string; expire: number; signature: string; publicKey: string; }
export const MEDIA_TYPES = 'image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm';
export function validateMediaFile(file: File): void {
  const image = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type);
  const video = ['video/mp4', 'video/webm'].includes(file.type);
  if (!image && !video) throw new Error('Choose a JPEG, PNG, WebP, AVIF, MP4 or WebM file.');
  if (!file.size || file.size > (image ? 10 : 100) * 1024 * 1024) throw new Error(image ? 'Images must be between 1 byte and 10 MB.' : 'Videos must be between 1 byte and 100 MB.');
}

@Injectable({ providedIn: 'root' })
export class MediaLibraryService {
  private readonly http = inject(HttpClient);
  private config?: Promise<string>;
  private baseUrl() {
    return this.config ??= firstValueFrom(this.http.get<{ apiBaseUrl: string }>('/media-config.json').pipe(timeout(15000))).then(config => {
      const base = config.apiBaseUrl.replace(/\/$/, '');
      if (base !== '/api/media' && !/^https:\/\/[^\s?#]+\/api\/media$/.test(base)) throw new Error('Invalid media server configuration.');
      return base;
    }).catch(error => { this.config = undefined; throw error; });
  }
  private async headers() {
    const { auth } = await getFirebase();
    await auth.authStateReady();
    if (!auth.currentUser) throw new Error('Please sign in again.');
    return { Authorization: 'Bearer ' + await auth.currentUser.getIdToken() };
  }
  async list(type: 'all' | 'image' | 'video' = 'all', page = 1): Promise<MediaPage> {
    return firstValueFrom(this.http.get<MediaPage>(await this.baseUrl(), { headers: await this.headers(), params: { type, page } }).pipe(timeout(20000)));
  }
  async uploadFile(file: File, signal: AbortSignal, progress: (percent: number) => void): Promise<MediaItem> {
    validateMediaFile(file);
    const auth = await firstValueFrom(this.http.get<UploadAuth>(await this.baseUrl() + '/auth', { headers: await this.headers() }).pipe(timeout(15000)));
    if (signal.aborted) throw new DOMException('Upload cancelled', 'AbortError');
    const response = await upload({ file, fileName: file.name, ...auth, folder: '/website', useUniqueFileName: true, abortSignal: signal,
      onProgress: event => progress(event.total ? Math.min(100, event.loaded / event.total * 100) : 0) });
    if (!response.url || !response.fileId) throw new Error('ImageKit did not return a file URL.');
    const kind = file.type.startsWith('video/') ? 'video' : 'image';
    return { fileId: response.fileId, name: response.name ?? file.name, url: response.url, kind, size: file.size,
      thumbnailUrl: response.thumbnailUrl ?? (kind === 'video' ? response.url + '/ik-thumbnail.jpg' : response.url) };
  }
}
