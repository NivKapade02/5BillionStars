import { Component, ElementRef, HostListener, OnDestroy, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CanDeactivateFn } from '@angular/router';
import { ContentFieldsComponent } from '../../components/content-fields/content-fields.component';
import { HomeComponent } from '../../../home/pages/home/home.component';
import { EventsComponent } from '../../../events/pages/events/events.component';
import { SITE_DEFAULTS } from '../../../../core/content/site-content.defaults';
import { SiteContentService, SECTION_LABELS, cloneContent, validateContent } from '../../../../core/services/site-content.service';
import type { SectionId, SectionContent } from '../../../../core/models/site-content.model';

@Component({ selector: 'app-admin-content', standalone: true,
  imports: [CommonModule, FormsModule, ContentFieldsComponent, HomeComponent, EventsComponent],
  template: `
    <div class="content-editor">
      <a href="/admin">Back to dashboard</a> · <a href="/admin/media">Images & Videos</a><h1>Website content</h1>
      <p>Choose images and videos from your media library or paste ImageKit URLs. Save drafts privately, preview, and publish each section when ready.</p>
      <label>Section<select [ngModel]="section" (ngModelChange)="select($event)" [disabled]="busy"><option *ngFor="let id of sections" [value]="id">{{ labels[id] }}</option></select></label>
      <p role="status">{{ message }}</p>
      @if (loaded) {
        <p>{{ dirty ? 'Unsaved changes' : 'All edits saved' }} · Draft revision {{ draftRevision }} · Published revision {{ publishedRevision }}</p>
        <div class="toolbar"><button (click)="save(false)" [disabled]="busy">Save draft</button><button (click)="preview()" [disabled]="busy">Preview</button><button (click)="save(true)" [disabled]="busy">Publish section</button><button (click)="reload()" [disabled]="busy">Reload section</button></div>
        <fieldset [disabled]="busy" class="form-fields"><app-content-fields [record]="form" [baseline]="defaults" /></fieldset>
      }
      @if (previewing) {
        <dialog #previewDialog aria-label="Website content preview" (cancel)="$event.preventDefault(); closePreview()"><div class="preview-toolbar"><strong>Private preview — {{ labels[section] }}</strong><button (click)="closePreview()">Close preview</button></div>
          <div class="preview-site">@if (section === 'events') { <app-events /> } @else { <app-home /> }</div>
        </dialog>
      }
    </div>
  `,
  styles: [`:host{display:block;background:#f8fafc;color:#172033;min-height:100vh;font-family:system-ui}.content-editor{max-width:1000px;margin:auto;padding:24px}h1{font-size:2rem}label{display:block;font-size:1rem}select,button{font:inherit;padding:10px;border:1px solid #94a3b8;border-radius:6px;background:white;color:#172033}select{display:block;max-width:100%;margin:12px 0}.toolbar{display:flex;flex-wrap:wrap;gap:8px;position:sticky;top:0;background:#f8fafc;padding:12px 0;z-index:2}button{cursor:pointer}button:disabled{opacity:.5}dialog{position:fixed;inset:1vh 1vw;width:98vw;height:98vh;max-width:none;max-height:none;margin:0;padding:0;border:2px solid #334155;z-index:10000;overflow:auto;background:white}.preview-toolbar{position:sticky;top:0;z-index:10001;display:flex;justify-content:space-between;align-items:center;padding:12px;background:#172033;color:white;gap:12px}.preview-site{isolation:isolate}`]
})
export class AdminContentComponent implements OnDestroy {
  readonly store = inject(SiteContentService);
  readonly labels = SECTION_LABELS;
  readonly sections = Object.keys(SECTION_LABELS) as SectionId[];
  section: SectionId = 'banner';
  form: SectionContent = {};
  defaults: SectionContent = {};
  draftRevision = 0;
  publishedRevision = 0;
  private saved = '';
  busy = false;
  loaded = false;
  previewing = false;
  message = '';
  @ViewChild(ContentFieldsComponent) fields?: ContentFieldsComponent;
  @ViewChild('previewDialog') set previewDialog(ref: ElementRef<HTMLDialogElement> | undefined) {
    if (ref && !ref.nativeElement.open) ref.nativeElement.showModal();
  }
  constructor() { void this.load(); }
  get dirty() { return this.loaded && JSON.stringify(this.form) !== this.saved; }
  canLeave() { return !this.busy && (!(this.dirty || this.fields?.hasUpload()) || window.confirm('Discard unsaved content changes and cancel any active upload?')); }
  @HostListener('window:beforeunload', ['$event']) beforeUnload(event: BeforeUnloadEvent) { if (this.dirty || this.busy || this.fields?.hasUpload()) { event.preventDefault(); event.returnValue = ''; } }
  @HostListener('document:keydown.escape') escape() { this.closePreview(); }
  async select(section: SectionId) { if (!this.canLeave()) return; this.closePreview(); this.section = section; await this.load(); }
  async reload() { if (this.canLeave()) await this.load(); }
  async load() {
    this.busy = true; this.loaded = false; this.message = 'Loading content…';
    try {
      const state = await this.store.load(this.section);
      this.defaults = cloneContent(SITE_DEFAULTS[this.section]) as unknown as SectionContent;
      this.form = cloneContent(state.draft?.content ?? state.published?.content ?? this.defaults);
      this.draftRevision = state.draft?.revision ?? 0; this.publishedRevision = state.published?.revision ?? 0;
      this.saved = JSON.stringify(this.form); this.loaded = true; this.message = '';
    } catch { this.message = 'Could not load content. Check your connection and deploy the updated Firestore rules, then reload this section.'; }
    finally { this.busy = false; }
  }
  async save(publish: boolean) {
    this.busy = true; this.message = '';
    const savedContent = cloneContent(this.form);
    try {
      const revision = await this.store.save(this.section, savedContent, this.draftRevision, this.publishedRevision, publish);
      this.draftRevision = revision.draft; this.publishedRevision = revision.published; this.saved = JSON.stringify(savedContent);
      this.message = publish ? 'Section published. Visitors will see the updated content.' : 'Draft saved privately.';
    } catch (error) { this.message = error instanceof Error ? error.message : 'Save failed. Your edits are still here.'; }
    finally { this.busy = false; }
  }
  preview() {
    try { validateContent(this.section, this.form); this.store.preview.set({ [this.section]: cloneContent(this.form) }); this.previewing = true; this.message = ''; }
    catch(error) { this.message = error instanceof Error ? error.message : 'Check your content.'; }
  }
  closePreview() { this.previewing = false; this.store.preview.set({}); }
  ngOnDestroy() { this.closePreview(); }
}
export const contentUnsavedGuard: CanDeactivateFn<AdminContentComponent> = component => component.canLeave();
