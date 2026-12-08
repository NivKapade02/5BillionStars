import { Component, ElementRef, Input, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { cloneContent, imageField, protectedField } from '../../../../core/services/site-content.service';
import type { SectionContent, ContentValue } from '../../../../core/models/site-content.model';
import { MediaLibraryComponent } from '../media-library/media-library.component';
import type { MediaItem } from '../../../../core/models/media.model';

@Component({ selector: 'app-content-fields', standalone: true, imports: [CommonModule, FormsModule, MediaLibraryComponent],
  template: `
    @for (key of keys; track key) {
      @if (!locked(key)) {
        @if (isArray(record[key])) {
          <fieldset><legend>{{ label(key) }}</legend>
            @for (item of list(key); track $index; let i = $index) {
              <details #itemDetails (toggle)="onToggle()"><summary>{{ itemLabel(item, i) }}</summary>
              @if (itemDetails.open) {
                @if (isObject(item)) { <app-content-fields [record]="object(item)" [baseline]="object(template(key, i))" /> }
                @else { <label>{{ label(key) }} {{ i + 1 }}<textarea [(ngModel)]="list(key)[i]"></textarea></label> }
                @if (key !== 'stays') {
                  <div class="actions"><button type="button" (click)="move(key,i,-1)" [disabled]="i === 0">Move up</button><button type="button" (click)="move(key,i,1)" [disabled]="i === list(key).length-1">Move down</button><button type="button" (click)="remove(key,i)">Remove</button></div>
                }
              }
              </details>
            }
            @if (key !== 'stays') { <button type="button" (click)="add(key)">Add {{ label(key) }} item</button> }
            @if (key === 'allMedia') { <button type="button" (click)="openLibrary(key, 'all')">Add photo or video from library</button> }
          </fieldset>
        } @else if (isObject(record[key])) {
          <fieldset><legend>{{ label(key) }}</legend><app-content-fields [record]="object(record[key])" [baseline]="object(baseline[key])" /></fieldset>
        } @else if (typeofValue(record[key]) === 'boolean') {
          <label><input type="checkbox" [(ngModel)]="record[key]"> {{ label(key) }}</label>
        } @else if (typeofValue(record[key]) === 'string') {
          <label>{{ label(key) }}<textarea [ngModel]="record[key]" (ngModelChange)="update(key, $event)" [attr.rows]="isImage(key) ? 2 : 3" maxlength="10000"></textarea></label>
          @if (isImage(key)) {
            <button type="button" (click)="openLibrary(key, key === 'src' && record['kind'] === 'video' ? 'video' : 'image')">Choose from library</button>
            <a href="https://imagekit.io/dashboard/media-library" target="_blank" rel="noopener noreferrer">Open ImageKit (new tab)</a>
            <p class="hint">Choose an uploaded file or paste an ImageKit URL.</p>
            @if (previewUrl(key); as url) { @if (key === 'src' && record['kind'] === 'video') { <video [src]="url" controls preload="metadata" style="max-width:100%;width:320px"></video> } @else { <img [src]="url" alt="Image preview" loading="lazy" (load)="imageErrors[key] = false" (error)="imageErrors[key] = true"><span *ngIf="imageErrors[key]" role="status">Image could not load. Check the URL.</span> } }
          }
        }
      }
    }
    @if (pickerKey) {
      <dialog #mediaDialog aria-label="Choose website media" (cancel)="$event.preventDefault(); closeLibrary()" style="width:min(1000px,95vw);max-height:90vh;overflow:auto;background:#f8fafc;color:#172033;border:1px solid #64748b;border-radius:12px;padding:20px">
        <button type="button" (click)="closeLibrary()">Close media library</button>
        <app-media-library [kind]="pickerKind" [picker]="true" (picked)="useMedia($event)" />
      </dialog>
    }
  `,
  styles: [`:host{display:block}fieldset{border:1px solid #94a3b8;border-radius:12px;padding:16px;margin:16px 0;min-width:0}legend{font-size:1.1rem}label{display:block;margin:12px 0;font-size:1rem}textarea{display:block;width:100%;box-sizing:border-box;border:1px solid #94a3b8;border-radius:6px;padding:10px;font:inherit;color:#172033;background:white}details{border-bottom:1px solid #94a3b8;padding:12px 0}summary{cursor:pointer;font-weight:600;padding:8px}button{font:inherit;padding:8px 12px;cursor:pointer;border-radius:6px;border:1px solid #94a3b8}button:disabled{opacity:.5;cursor:default}.actions{display:flex;gap:8px;flex-wrap:wrap}img{display:block;max-width:100%;width:220px;height:140px;object-fit:contain;background:#e2e8f0;margin:8px 0}.hint{font-size:.9rem}a{color:inherit;text-decoration:underline}`]
})
export class ContentFieldsComponent {
  @Input({ required: true }) record: SectionContent = {};
  @Input() baseline: SectionContent = {};
  imageErrors: Record<string, boolean> = {};
  pickerKey = '';
  pickerKind: 'all' | 'image' | 'video' = 'image';
  @ViewChild(MediaLibraryComponent) library?: MediaLibraryComponent;
  @ViewChildren(ContentFieldsComponent) childFields?: QueryList<ContentFieldsComponent>;
  @ViewChild('mediaDialog') set mediaDialog(ref: ElementRef<HTMLDialogElement> | undefined) { if (ref && !ref.nativeElement.open) ref.nativeElement.showModal(); }
  hasUpload(): boolean { return !!this.library?.busy || !!this.childFields?.some(field => field.hasUpload()); }
  openLibrary(key: string, kind: 'all' | 'image' | 'video') { this.pickerKey = key; this.pickerKind = kind; }
  closeLibrary() { if (!this.library?.busy || window.confirm('Cancel the upload and close the media library?')) this.pickerKey = ''; }
  useMedia(item: MediaItem) {
    if (this.library?.busy) return;
    if (this.pickerKey === 'allMedia') {
      this.list('allMedia').push({ kind: item.kind === 'image' ? 'photo' : 'video', src: item.url, smallSrc: item.kind === 'image' ? item.url : item.thumbnailUrl,
        thumbnail: item.thumbnailUrl, poster: item.thumbnailUrl, category: '', title: item.name, alt: item.name });
    } else this.update(this.pickerKey, item.url);
    this.pickerKey = '';
  }
  onToggle() { /* Angular refreshes the opened item's fields after the toggle event. */ }
  get keys() { return Object.keys(this.record); }
  isArray = Array.isArray;
  typeofValue = (v: ContentValue) => typeof v;
  isObject = (v: ContentValue) => v !== null && typeof v === 'object' && !Array.isArray(v);
  object = (v: ContentValue) => (v ?? {}) as SectionContent;
  list(key: string) { return this.record[key] as ContentValue[]; }
  template(key: string, index: number) { const items = (this.baseline[key] ?? []) as ContentValue[]; return items[index] ?? items[0] ?? {}; }
  locked = protectedField;
  isImage = imageField;
  label(key: string) {
    if (/^(text|copy)\d+$/.test(key)) return String(this.baseline[key] ?? key).slice(0, 85);
    return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, s => s.toUpperCase());
  }
  itemLabel(item: ContentValue, i: number): string { const obj = this.object(item); return String(obj['name'] ?? obj['title'] ?? obj['question'] ?? obj['label'] ?? `Item ${i+1}`); }
  move(key: string, i: number, direction: number) { const a=this.list(key); [a[i],a[i+direction]]=[a[i+direction],a[i]]; }
  remove(key: string, i: number) { this.list(key).splice(i,1); }
  add(key: string) { const value = cloneContent(this.template(key, 0)); this.list(key).push(value); }
  update(key: string, value: string) {
    this.record[key] = value;
    if (key === 'src' && this.record['kind'] === 'photo') {
      this.record['thumbnail'] = value;
      if ('smallSrc' in this.record) this.record['smallSrc'] = value;
    }
  }
  previewUrl(key: string): string {
    const v = String(this.record[key]);
    return v.startsWith('https://ik.imagekit.io/5billionstars/') || v.startsWith('/images/') || v.startsWith('images/') || v.startsWith('/assets/') ? v : '';
  }
}
