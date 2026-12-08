import { TestBed } from '@angular/core/testing';
import { AdminContentComponent } from './admin-content.component';
import { ContentFieldsComponent } from '../../components/content-fields/content-fields.component';
import { SITE_DEFAULTS } from '../../../../core/content/site-content.defaults';
import { SiteContentService, cloneContent } from '../../../../core/services/site-content.service';
import type { SectionContent } from '../../../../core/models/site-content.model';
import { PLATFORM_ID, signal } from '@angular/core';
import { provideRouter } from '@angular/router';

describe('Admin content editing', () => {
  let component: AdminContentComponent;
  let store: { load: jasmine.Spy; save: jasmine.Spy; preview: ReturnType<typeof signal> };
  beforeEach(async () => {
    store = { load: jasmine.createSpy().and.resolveTo({ draft: null, published: null }), save: jasmine.createSpy().and.resolveTo({ draft: 1, published: 1 }), preview: signal({}) };
    TestBed.configureTestingModule({ providers: [{ provide: SiteContentService, useValue: store }] });
    component = TestBed.runInInjectionContext(() => new AdminContentComponent());
    await Promise.resolve();
  });
  afterEach(() => component.ngOnDestroy());
  it('starts from existing defaults and saves drafts without publishing', async () => {
    component.form['slides'] = [];
    expect(component.dirty).toBeTrue();
    await component.save(false);
    expect(store.save.calls.mostRecent().args[4]).toBeFalse();
    expect(component.message).toContain('privately');
    expect(component.dirty).toBeFalse();
  });
  it('restores a saved draft and uses its revisions when publishing', async () => {
    const content = cloneContent(SITE_DEFAULTS.banner) as unknown as SectionContent;
    (content['slides'] as SectionContent[])[0]['label'] = 'Saved lake view';
    store.load.and.resolveTo({ draft: { content, revision: 4 }, published: { content, revision: 2 } });
    await component.load();
    expect(component.form).toEqual(content);
    await component.save(true);
    expect(store.save).toHaveBeenCalledWith('banner', content, 4, 2, true);
  });
  it('retains edits on a stale save and warns before leaving', async () => {
    component.form['slides'] = [];
    store.save.and.rejectWith(new Error('This section changed in another session. Reload it before saving.'));
    await component.save(true);
    expect(component.message).toContain('another session');
    expect(component.dirty).toBeTrue();
    spyOn(window, 'confirm').and.returnValue(false);
    expect(component.canLeave()).toBeFalse();
    const event = new Event('beforeunload', { cancelable: true }) as BeforeUnloadEvent;
    component.beforeUnload(event);
    expect(event.defaultPrevented).toBeTrue();
  });
  it('previews unsaved content without calling save and clears it on close', () => {
    component.form['slides'] = [];
    component.preview();
    expect(component.previewing).toBeTrue();
    expect(store.preview()).toEqual({ banner: component.form });
    expect(store.save).not.toHaveBeenCalled();
    component.closePreview();
    expect(store.preview()).toEqual({});
  });
  it('updates photo thumbnails with the main image and permits list reordering', () => {
    const fields = new ContentFieldsComponent();
    fields.record = { kind: 'photo', src: '/images/old.jpg', thumbnail: '/images/thumb.jpg', smallSrc: '/images/small.jpg' };
    fields.update('src', 'https://ik.imagekit.io/5billionstars/new.jpg');
    expect(String(fields.record['thumbnail'])).toBe(String(fields.record['src']));
    expect(String(fields.record['smallSrc'])).toBe(String(fields.record['src']));
    fields.record = { items: [{ title: 'First' }, { title: 'Second' }] };
    fields.baseline = cloneContent(fields.record);
    fields.move('items', 1, -1);
    expect(String((fields.list('items')[0] as SectionContent)['title'])).toBe('Second');
    fields.remove('items', 1);
    fields.add('items');
    expect(fields.list('items').length).toBe(2);
  });
});

describe('Content editor in the browser', () => {
  it('renders the actual homepage inside a private modal and clears overrides when closed', async () => {
    await TestBed.configureTestingModule({ imports: [AdminContentComponent], providers: [provideRouter([]), { provide: PLATFORM_ID, useValue: 'server' }] }).compileComponents();
    const store = TestBed.inject(SiteContentService);
    spyOn(store, 'load').and.resolveTo({ draft: null, published: null });
    const save = spyOn(store, 'save');
    const fixture = TestBed.createComponent(AdminContentComponent);
    fixture.componentInstance.section = 'about';
    await fixture.componentInstance.load();
    fixture.componentInstance.form['copy1'] = 'Private preview heading';
    fixture.detectChanges();
    fixture.componentInstance.preview();
    fixture.detectChanges();
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBeTrue();
    expect(dialog.querySelector('app-home h1')?.textContent).toContain('Private preview heading');
    expect(save).not.toHaveBeenCalled();
    fixture.componentInstance.closePreview();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('dialog')).toBeNull();
    expect(store.preview()).toEqual({});
    fixture.destroy();
  });
});

