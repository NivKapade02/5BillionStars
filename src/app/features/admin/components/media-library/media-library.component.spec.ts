import { TestBed } from '@angular/core/testing';
import { MediaLibraryComponent } from './media-library.component';
import { MediaLibraryService, validateMediaFile } from '../../../../core/services/media-library.service';
import type { MediaItem } from '../../../../core/models/media.model';
import { ContentFieldsComponent } from '../content-fields/content-fields.component';
import { SITE_DEFAULTS } from '../../../../core/content/site-content.defaults';
import { cloneContent, validateContent } from '../../../../core/services/site-content.service';
import type { SectionContent } from '../../../../core/models/site-content.model';

describe('Admin images and videos', () => {
  const image: MediaItem = { fileId: 'image1', name: 'Lake.jpg', url: 'https://ik.imagekit.io/5billionstars/lake.jpg', thumbnailUrl: 'https://ik.imagekit.io/5billionstars/lake.jpg', kind: 'image' };
  const video: MediaItem = { fileId: 'video1', name: 'Camp.mp4', url: 'https://ik.imagekit.io/5billionstars/camp.mp4', thumbnailUrl: 'https://ik.imagekit.io/5billionstars/camp.mp4/ik-thumbnail.jpg', kind: 'video' };
  let store: { list: jasmine.Spy; uploadFile: jasmine.Spy };
  beforeEach(() => {
    store = { list: jasmine.createSpy().and.resolveTo({ items: [image, video], page: 1, hasMore: false }), uploadFile: jasmine.createSpy().and.resolveTo(image) };
    TestBed.configureTestingModule({ imports: [MediaLibraryComponent], providers: [{ provide: MediaLibraryService, useValue: store }] });
  });
  it('validates supported types and image/video file limits', () => {
    expect(() => validateMediaFile(new File(['image'], 'lake.jpg', { type: 'image/jpeg' }))).not.toThrow();
    expect(() => validateMediaFile(new File(['video'], 'camp.mp4', { type: 'video/mp4' }))).not.toThrow();
    expect(() => validateMediaFile(new File(['script'], 'bad.svg', { type: 'image/svg+xml' }))).toThrow();
    expect(() => validateMediaFile(new File([], 'empty.jpg', { type: 'image/jpeg' }))).toThrow();
    const bigImage = new File(['x'], 'big.jpg', { type: 'image/jpeg' }); Object.defineProperty(bigImage, 'size', { value: 10 * 1024 * 1024 + 1 });
    const bigVideo = new File(['x'], 'big.mp4', { type: 'video/mp4' }); Object.defineProperty(bigVideo, 'size', { value: 100 * 1024 * 1024 + 1 });
    expect(() => validateMediaFile(bigImage)).toThrow(); expect(() => validateMediaFile(bigVideo)).toThrow();
  });
  it('renders the library with video controls and selects media', async () => {
    const fixture = TestBed.createComponent(MediaLibraryComponent);
    fixture.componentInstance.picker = true;
    fixture.detectChanges(); await fixture.whenStable(); fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('article').length).toBe(2);
    expect(fixture.nativeElement.querySelector('video[controls]')).not.toBeNull();
    const selected = spyOn(fixture.componentInstance.picked, 'emit');
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
    buttons.find(button => button.textContent?.includes('Use this video'))!.click();
    expect(selected).toHaveBeenCalledWith(video); fixture.destroy();
  });
  it('cancels an upload and creates a new controller when retrying', async () => {
    const fixture = TestBed.createComponent(MediaLibraryComponent), component = fixture.componentInstance;
    component.selectedFile = new File(['image'], 'lake.jpg', { type: 'image/jpeg' });
    store.uploadFile.and.callFake((_file: File, signal: AbortSignal, progress: (value: number) => void) => new Promise((_resolve, reject) => {
      progress(40); signal.addEventListener('abort', () => reject(new DOMException('Cancelled', 'AbortError')));
    }));
    const pending = component.upload(); const firstSignal = store.uploadFile.calls.mostRecent().args[1];
    expect(component.progress).toBe(40); expect(component.busy).toBeTrue();
    component.cancel(); await pending;
    expect(firstSignal.aborted).toBeTrue(); expect(component.message).toContain('cancelled'); expect(component.busy).toBeFalse();
    store.uploadFile.and.resolveTo(image); await component.upload();
    const nextSignal = store.uploadFile.calls.mostRecent().args[1];
    expect(nextSignal).not.toBe(firstSignal); expect(nextSignal.aborted).toBeFalse(); expect(component.progress).toBe(100);
    fixture.destroy();
  });
  it('leaves failed uploads retryable and displays server errors', async () => {
    const fixture = TestBed.createComponent(MediaLibraryComponent), component = fixture.componentInstance;
    const file = new File(['image'], 'lake.jpg', { type: 'image/jpeg' }); component.selectedFile = file;
    store.uploadFile.and.rejectWith(new Error('Upload service unavailable'));
    await component.upload(); expect(component.selectedFile).toBe(file); expect(component.busy).toBeFalse(); expect(component.message).toContain('unavailable');
    fixture.destroy();
  });
  it('keeps the selected video preview after a successful upload clears the file selection', async () => {
    const fixture = TestBed.createComponent(MediaLibraryComponent), component = fixture.componentInstance;
    fixture.detectChanges(); await fixture.whenStable();
    const transfer = new DataTransfer(); transfer.items.add(new File(['video'], 'camp.mp4', { type: 'video/mp4' }));
    const input = fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
    input.files = transfer.files; input.dispatchEvent(new Event('change'));
    store.uploadFile.and.resolveTo(video); await component.upload(); fixture.detectChanges();
    expect(component.selectedFile).toBeNull(); expect(fixture.nativeElement.querySelector('.local-preview')?.tagName).toBe('VIDEO');
    fixture.destroy();
  });
  it('assigns selected images to fields and videos to gallery drafts without publishing', () => {
    const fields = new ContentFieldsComponent();
    fields.record = { image: '/images/old.jpg' }; fields.openLibrary('image', 'image'); fields.useMedia(image);
    expect(String(fields.record['image'])).toBe(image.url);
    fields.record = cloneContent(SITE_DEFAULTS.gallery) as unknown as SectionContent;
    fields.openLibrary('allMedia', 'all'); fields.useMedia(video);
    const last = (fields.record['allMedia'] as SectionContent[]).at(-1)!;
    expect(String(last['kind'])).toBe('video'); expect(String(last['poster'])).toBe(video.thumbnailUrl);
    expect(() => validateContent('gallery', fields.record)).not.toThrow();
  });
});
