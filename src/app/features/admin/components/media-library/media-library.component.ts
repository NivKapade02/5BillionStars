import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ImageKitAbortError, ImageKitInvalidRequestError, ImageKitUploadNetworkError, ImageKitServerError } from '@imagekit/angular';
import { MEDIA_TYPES, MediaLibraryService, validateMediaFile } from '../../../../core/services/media-library.service';
import type { MediaItem } from '../../../../core/models/media.model';

@Component({ selector: 'app-media-library', standalone: true, imports: [FormsModule],
  template: `
    <section aria-label="ImageKit media library">
      <h2>Upload images & videos</h2><p>Images up to 10 MB; MP4 or WebM videos up to 100 MB. Uploading keeps your website unchanged until you select media and publish a section.</p>
      <label>Choose a file<input type="file" [accept]="accept" (change)="selectFile($event)" [disabled]="busy"></label>
      @if (localUrl) { @if (localVideo) { <video class="local-preview" [src]="localUrl" controls preload="metadata"></video> } @else { <img class="local-preview" [src]="localUrl" alt="Selected file preview"> } }
      <div class="actions"><button type="button" (click)="upload()" [disabled]="!selectedFile || busy">{{ busy ? 'Uploading…' : 'Upload file' }}</button>@if (busy) { <button type="button" (click)="cancel()">Cancel upload</button> }</div>
      @if (busy || progress > 0) { <label>Upload progress <progress [value]="progress" max="100"></progress> {{ progress.toFixed(0) }}%</label> }
      <p role="status" aria-live="polite">{{ message }}</p>
      <div class="actions"><label>Show<select [(ngModel)]="filter" (ngModelChange)="load(1)" [disabled]="loading || kind !== 'all'"><option value="all">Images & videos</option><option value="image">Images</option><option value="video">Videos</option></select></label><button type="button" (click)="load(page)" [disabled]="loading">Refresh library</button></div>
      @if (loading) { <p role="status">Loading media…</p> }
      @if (libraryError) { <p role="alert">{{ libraryError }}</p> }
      <div class="media-grid">
        @for (item of items; track item.fileId) {
          <article><img [src]="item.thumbnailUrl" [alt]="item.name" loading="lazy" (error)="failedImages[item.fileId] = true">
            @if (failedImages[item.fileId]) { <p>Preview unavailable</p> }
            <h3>{{ item.name }}</h3><p>{{ item.kind === 'video' ? 'Video' : 'Image' }}</p>
            @if (item.kind === 'video') { <details><summary>Play video</summary><video [src]="item.url" controls preload="none"></video></details> }
            <div class="actions"><button type="button" (click)="copy(item)">Copy URL</button>@if (picker) { <button type="button" (click)="picked.emit(item)" [disabled]="busy">Use this {{ item.kind }}</button> }</div>
          </article>
        } @empty { @if (!loading) { <p>No media to display. Upload a file or refresh the library.</p> } }
      </div>
      <div class="actions"><button type="button" (click)="load(page - 1)" [disabled]="page <= 1 || loading">Previous page</button><span>Page {{ page }}</span><button type="button" (click)="load(page + 1)" [disabled]="!hasMore || loading">Next page</button></div>
      @if (copyFallback) { <label>Copy this URL<input readonly [value]="copyFallback" (focus)="$any($event.target).select()"></label> }
    </section>
  `,
  styles: [`:host{display:block;font:1rem system-ui;color:#172033}label{display:block;margin:12px 0}input,select,button{font:inherit;max-width:100%;padding:9px;border:1px solid #94a3b8;border-radius:6px;background:white;color:#172033}button{cursor:pointer}button:disabled{opacity:.5;cursor:default}.actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0}.media-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:16px}article{padding:12px;border:1px solid #cbd5e1;border-radius:10px;min-width:0}article img{width:100%;height:150px;object-fit:contain;background:#e2e8f0}h3{font-size:1rem;overflow-wrap:anywhere}video,.local-preview{max-width:100%;width:360px;max-height:240px}article video{width:100%}progress{max-width:70%}input[readonly]{width:100%;box-sizing:border-box}`]
})
export class MediaLibraryComponent implements OnInit, OnDestroy {
  private readonly media = inject(MediaLibraryService);
  @Input() kind: 'all' | 'image' | 'video' = 'all';
  @Input() picker = false;
  @Output() picked = new EventEmitter<MediaItem>();
  filter: 'all' | 'image' | 'video' = 'all';
  items: MediaItem[] = [];
  page = 1;
  hasMore = false;
  loading = false;
  busy = false;
  progress = 0;
  message = '';
  libraryError = '';
  selectedFile: File | null = null;
  localUrl = '';
  localVideo = false;
  copyFallback = '';
  failedImages: Record<string, boolean> = {};
  private controller?: AbortController;
  private destroyed = false;
  private loadVersion = 0;
  get accept() { return this.kind === 'all' ? MEDIA_TYPES : MEDIA_TYPES.split(',').filter(t => t.startsWith(this.kind + '/')).join(','); }
  ngOnInit() { this.filter = this.kind; void this.load(1); }
  async load(page: number) {
    const version = ++this.loadVersion;
    this.loading = true; this.libraryError = '';
    try {
      const result = await this.media.list(this.filter, page);
      if (!this.destroyed && version === this.loadVersion) { this.items = result.items; this.page = result.page; this.hasMore = result.hasMore; }
    } catch (error) { if (!this.destroyed && version === this.loadVersion) this.libraryError = this.errorMessage(error); }
    finally { if (!this.destroyed && version === this.loadVersion) this.loading = false; }
  }
  selectFile(event: Event) {
    const input = event.target as HTMLInputElement, file = input.files?.[0];
    this.selectedFile = null; this.progress = 0; this.message = '';
    if (this.localUrl) URL.revokeObjectURL(this.localUrl);
    this.localUrl = '';
    if (!file) return;
    try {
      validateMediaFile(file);
      if (this.kind !== 'all' && !file.type.startsWith(this.kind + '/')) throw new Error(`Choose an ${this.kind} file for this field.`);
      this.selectedFile = file; this.localVideo = file.type.startsWith('video/'); this.localUrl = URL.createObjectURL(file);
    } catch (error) { input.value = ''; this.message = this.errorMessage(error); }
  }
  async upload() {
    if (!this.selectedFile || this.busy) return;
    this.controller = new AbortController();
    this.busy = true; this.progress = 0; this.message = 'Authorizing upload…';
    try {
      const item = await this.media.uploadFile(this.selectedFile, this.controller.signal, value => { if (!this.destroyed) { this.progress = value; this.message = 'Uploading…'; } });
      if (this.destroyed) return;
      this.progress = 100; this.message = 'Upload successful. You can now use this file in your content.';
      this.selectedFile = null;
      await this.load(1);
      // Show the successful upload even if provider listing is briefly delayed.
      if (!this.destroyed && !this.items.some(file => file.fileId === item.fileId) && (this.filter === 'all' || this.filter === item.kind)) this.items = [item, ...this.items].slice(0, 24);
    } catch (error) { if (!this.destroyed) this.message = this.controller.signal.aborted ? 'Upload cancelled. You can retry.' : this.errorMessage(error); }
    finally { if (!this.destroyed) this.busy = false; }
  }
  cancel() { this.controller?.abort(); }
  async copy(item: MediaItem) {
    try { await navigator.clipboard.writeText(item.url); this.message = 'URL copied.'; this.copyFallback = ''; }
    catch { this.copyFallback = item.url; this.message = 'Select and copy the URL below.'; }
  }
  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) return error.error?.error || 'Cannot reach the media server. Check its configuration and your login.';
    if (error instanceof ImageKitAbortError) return 'Upload cancelled. You can retry.';
    if (error instanceof ImageKitUploadNetworkError) return 'Upload network error. Check your connection and retry.';
    if (error instanceof ImageKitServerError) return 'ImageKit could not complete the upload. Please retry.';
    if (error instanceof ImageKitInvalidRequestError) return 'ImageKit rejected this upload. Check the file and server configuration.';
    return error instanceof Error ? error.message : 'Could not complete this operation. Please retry.';
  }
  ngOnDestroy() { this.destroyed = true; this.controller?.abort(); if (this.localUrl) URL.revokeObjectURL(this.localUrl); }
}
