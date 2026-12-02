import { Injectable, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { getFirebase } from './firebase-client';
import { SITE_DEFAULTS } from './site-content.defaults';

export type SectionId = keyof typeof SITE_DEFAULTS;
export type ContentValue = string | number | boolean | null | ContentValue[] | { [key: string]: ContentValue };
export type SectionContent = { [key: string]: ContentValue };
export interface ContentDocument { content: SectionContent; revision: number; updatedAt?: unknown; actor?: string; }
export const IMAGEKIT_ENDPOINT = 'https://ik.imagekit.io/5billionstars/';
export const SECTION_LABELS: Record<SectionId, string> = {
  banner: 'Banner', about: 'About & home', stays: 'Stays', gallery: 'Gallery', restaurant: 'Restaurant',
  schedule: 'Camping schedule', games: 'Games', entertainment: 'Entertainment', nearby: 'Nearby places & stargazing',
  faqs: 'FAQs', events: 'Events', contact: 'Contact & footer'
};
export const cloneContent = <T>(value: T): T => JSON.parse(JSON.stringify(value));
export const protectedField = (key: string) => ['price', 'preference', 'id', 'step', 'icon', 'tone', 'kind'].includes(key);
export const imageField = (key: string) => /^(image\d*|src|smallSrc|thumbnail|poster|file)$/i.test(key);
export function validImageUrl(url: string): boolean {
  try { const u = new URL(url); return u.origin === 'https://ik.imagekit.io' && u.pathname.startsWith('/5billionstars/') && u.pathname.length > 16 && !u.username && !u.password; }
  catch { return false; }
}

// Reject structural changes and executable URLs; allow bundled image paths only when unchanged.
export function validateContent(section: SectionId, content: SectionContent): void {
  const defaults = cloneContent(SITE_DEFAULTS[section]) as unknown as SectionContent;
  const bundledImages = new Set<string>();
  function collect(v: ContentValue, key = '') {
    if (typeof v === 'string' && imageField(key)) bundledImages.add(v);
    else if (Array.isArray(v)) v.forEach(item => collect(item));
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, item]) => collect(item, k));
  }
  collect(defaults);
  function check(value: ContentValue, example: ContentValue, key: string, path: string): void {
    if ((key === 'preference' || (section === 'stays' && key === 'price')) && JSON.stringify(value) !== JSON.stringify(example)) throw new Error(`${path} is controlled by the website.`);
    if (Array.isArray(example)) {
      if (!Array.isArray(value) || value.length > 300) throw new Error(`${path}: invalid list.`);
      // Fixed stay offerings retain their booking identities; other lists may be empty.
      if (section === 'stays' && key === 'stays' && value.length !== example.length) throw new Error('Keep both stay offerings.');
      value.forEach((item, index) => {
        const record = item && typeof item === 'object' && !Array.isArray(item) ? item : null;
        const original = record ? ['preference', 'src', 'thumbnail', 'image', 'file', 'name', 'title', 'question', 'id', 'step', 'label'].map(k => {
          if (record[k] === undefined) return undefined;
          const matches = example.filter(candidate => candidate && typeof candidate === 'object' && !Array.isArray(candidate) && record[k] === candidate[k]);
          return matches.length === 1 ? matches[0] : undefined;
        }).find(candidate => candidate !== undefined) : undefined;
        check(item, original ?? example[index] ?? example[0], '', `${path} ${index + 1}`);
      });
    } else if (example !== null && typeof example === 'object') {
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${path}: invalid item.`);
      const sample = example as SectionContent, record = value as SectionContent;
      if (Object.keys(record).some(k => !(k in sample))) throw new Error(`${path}: unknown field.`);
      for (const field of Object.keys(sample)) {
        if (!(field in record)) throw new Error(`${path}: missing ${field}.`);
        check(record[field], sample[field], field, `${path} / ${field}`);
      }
    } else {
      if (key === 'kind' && !['photo', 'video'].includes(String(value))) throw new Error(`${path}: choose a photo or video.`);
      if (section === 'restaurant' && key === 'price') {
        if (value !== null && (typeof value !== 'number' || !Number.isFinite(value) || value < 0)) throw new Error(`${path}: invalid restaurant price.`);
        return;
      }
      if (typeof value !== typeof example || (typeof value === 'string' && value.length > 10000)) throw new Error(`${path}: invalid value.`);
      if (imageField(key) && typeof value === 'string' && !bundledImages.has(value) && !validImageUrl(value)) throw new Error(`${path}: use an image URL beginning with ${IMAGEKIT_ENDPOINT}`);
    }
  }
  check(content, defaults, '', SECTION_LABELS[section]);
  if (section === 'contact') {
    if (!/^\+[1-9]\d{7,14}$/.test(String(content['phone']))) throw new Error('Use an international phone number such as +918624908808.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(content['email']))) throw new Error('Enter a valid contact email address.');
  }
  if (JSON.stringify(content).length > 700000) throw new Error('This section is too large.');
}

@Injectable({ providedIn: 'root' })
export class SiteContentService implements OnDestroy {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly published = signal<Partial<Record<SectionId, SectionContent>>>({});
  readonly preview = signal<Partial<Record<SectionId, SectionContent>>>({});
  private started = false;
  private destroyed = false;
  private stop?: () => void;
  constructor() { if (this.browser) void this.start(); }
  private async start() {
    if (this.started) return;
    this.started = true;
    try {
      const { db, firestoreSdk: sdk } = await getFirebase();
      if (this.destroyed) return;
      this.stop = sdk.onSnapshot(sdk.collection(db, 'siteContent'), snapshot => {
        const next = { ...this.published() };
        for (const change of snapshot.docChanges()) {
          const section = change.doc.id as SectionId;
          if (!(section in SITE_DEFAULTS)) continue;
          if (change.type === 'removed') { delete next[section]; continue; }
          try { const content = change.doc.data()['content']; validateContent(section, content); next[section] = content; } catch { /* Retain last valid content. */ }
        }
        this.published.set(next);
      }, () => { /* Defaults or the last successful snapshot remain visible. */ });
    } catch { this.started = false; }
  }
  value<T>(section: SectionId, key: string, fallback: T): T {
    const data = this.preview()[section] ?? this.published()[section] ?? SITE_DEFAULTS[section];
    return ((data as unknown as Record<string, unknown>)[key] ?? fallback) as T;
  }
  media(value: string, prefix: string): string { return value.startsWith('https://') ? value : prefix + value; }
  ngOnDestroy() { this.destroyed = true; this.stop?.(); }
  async load(section: SectionId): Promise<{ draft: ContentDocument | null; published: ContentDocument | null }> {
    const { db, firestoreSdk: sdk } = await getFirebase();
    const [draft, published] = await Promise.all([sdk.getDocFromServer(sdk.doc(db, 'siteContentDrafts', section)), sdk.getDocFromServer(sdk.doc(db, 'siteContent', section))]);
    return { draft: draft.exists() ? draft.data() as ContentDocument : null, published: published.exists() ? published.data() as ContentDocument : null };
  }
  async save(section: SectionId, content: SectionContent, expectedDraft: number, expectedPublished: number, publish: boolean): Promise<{ draft: number; published: number }> {
    validateContent(section, content);
    const { db, auth, firestoreSdk: sdk } = await getFirebase();
    if (!auth.currentUser) throw new Error('Please sign in again.');
    const actor = auth.currentUser.uid;
    const draftRef = sdk.doc(db, 'siteContentDrafts', section), publicRef = sdk.doc(db, 'siteContent', section);
    const auditRef = sdk.doc(sdk.collection(db, 'adminActivity'));
    return sdk.runTransaction(db, async tx => {
      const [draft, published] = await Promise.all([tx.get(draftRef), tx.get(publicRef)]);
      const dr = draft.data()?.['revision'] ?? 0, pr = published.data()?.['revision'] ?? 0;
      if (dr !== expectedDraft || pr !== expectedPublished) throw new Error('This section changed in another session. Reload it before saving; copy any edits you want to keep.');
      const record = { content: cloneContent(content), actor, updatedAt: sdk.serverTimestamp() };
      tx.set(draftRef, { ...record, revision: dr + 1 });
      if (publish) tx.set(publicRef, { ...record, revision: pr + 1, activityId: auditRef.id });
      tx.set(auditRef, { action: publish ? 'content_published' : 'content_draft_saved', reference: section, actor, createdAt: sdk.serverTimestamp() });
      return { draft: dr + 1, published: publish ? pr + 1 : pr };
    });
  }
}
