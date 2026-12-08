import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SITE_DEFAULTS } from '../content/site-content.defaults';
import { SiteContentService, cloneContent, validImageUrl, validateContent } from './site-content.service';
import type { SectionId, SectionContent } from '../models/site-content.model';
import { PhotoGalleryComponent } from '../../features/home/components/photo-gallery/photo-gallery.component';
import { CampsiteEntertainmentComponent } from '../../features/home/components/campsite-entertainment/campsite-entertainment.component';

describe('Website content', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] }));
  it('accepts every bundled section and empty or reordered marketing lists', () => {
    for (const section of Object.keys(SITE_DEFAULTS) as SectionId[]) {
      const data = cloneContent(SITE_DEFAULTS[section]) as unknown as SectionContent;
      expect(() => validateContent(section, data)).not.toThrow();
      for (const key of Object.keys(data)) if (Array.isArray(data[key]) && key !== 'stays') {
        (data[key] as unknown[]).reverse();
        expect(() => validateContent(section, data)).not.toThrow();
        data[key] = [];
      }
      expect(() => validateContent(section, data)).not.toThrow();
    }
  });
  it('accepts only this ImageKit account for new images', () => {
    expect(validImageUrl('https://ik.imagekit.io/5billionstars/banner.jpg')).toBeTrue();
    for (const url of ['https://ik.imagekit.io/other/banner.jpg', 'https://ik.imagekit.io.evil.test/5billionstars/a.jpg', 'javascript:alert(1)', 'https://user@ik.imagekit.io/5billionstars/a.jpg']) expect(validImageUrl(url)).toBeFalse();
    const data = cloneContent(SITE_DEFAULTS.banner) as unknown as SectionContent;
    const slides = data['slides'] as SectionContent[];
    slides[0]['src'] = 'https://ik.imagekit.io/5billionstars/new.jpg';
    expect(() => validateContent('banner', data)).not.toThrow();
    slides[0]['src'] = 'https://example.com/new.jpg';
    expect(() => validateContent('banner', data)).toThrow();
  });
  it('protects booking prices and stay identities', () => {
    const data = cloneContent(SITE_DEFAULTS.stays) as unknown as SectionContent;
    ((data['stays'] as SectionContent[])[0]['price'] as SectionContent)['offer'] = 1;
    expect(() => validateContent('stays', data)).toThrow();
  });
  it('uses defaults during prerender and isolates a private preview until closed', () => {
    const store = TestBed.inject(SiteContentService);
    expect(store.value('banner', 'slides', SITE_DEFAULTS.banner.slides)).toEqual(SITE_DEFAULTS.banner.slides);
    store.preview.set({ banner: { slides: [] } });
    expect(store.value('banner', 'slides', ['fallback'])).toEqual([]);
    expect(store.value('stays', 'stays', SITE_DEFAULTS.stays.stays)).toEqual(SITE_DEFAULTS.stays.stays);
    store.preview.set({});
    expect(store.value('banner', 'slides', SITE_DEFAULTS.banner.slides)).toEqual(SITE_DEFAULTS.banner.slides);
  });
  it('clamps removed active items and renders empty galleries safely', () => {
    const gallery = TestBed.createComponent(PhotoGalleryComponent);
    const store = TestBed.inject(SiteContentService);
    gallery.componentInstance.activeIndex = 50;
    store.preview.set({ gallery: { ...cloneContent(SITE_DEFAULTS.gallery) as unknown as SectionContent, allMedia: [cloneContent(SITE_DEFAULTS.gallery.allMedia[0]) as unknown as SectionContent] } });
    expect(gallery.componentInstance.activePhoto.src).toBe(SITE_DEFAULTS.gallery.allMedia[0].src);
    store.preview.set({ gallery: { ...cloneContent(SITE_DEFAULTS.gallery) as unknown as SectionContent, allMedia: [] } });
    gallery.detectChanges();
    expect(gallery.nativeElement.textContent).toContain('No items to display');
    gallery.componentInstance.next();
    expect(gallery.componentInstance.activeIndex).toBe(0);
    gallery.destroy();
  });
  it('clamps the active entertainment item after removal', () => {
    const fixture = TestBed.createComponent(CampsiteEntertainmentComponent);
    fixture.componentInstance.selectedIndex = 2;
    TestBed.inject(SiteContentService).preview.set({ entertainment: { ...cloneContent(SITE_DEFAULTS.entertainment) as unknown as SectionContent, experiences: [cloneContent(SITE_DEFAULTS.entertainment.experiences[0]) as unknown as SectionContent] } });
    expect(fixture.componentInstance.selected.name).toBe('Movie nights');
    fixture.destroy();
  });
});

