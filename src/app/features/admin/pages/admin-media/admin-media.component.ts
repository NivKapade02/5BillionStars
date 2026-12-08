import { Component, HostListener, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MediaLibraryComponent } from '../../components/media-library/media-library.component';

@Component({ selector: 'app-admin-media', standalone: true, imports: [RouterLink, MediaLibraryComponent],
  template: `<div class="media-shell"><aside><h2>5 Billion Stars</h2><nav aria-label="Admin navigation"><a routerLink="/admin">Dashboard</a><a routerLink="/admin/content">Website Content</a><a routerLink="/admin/media" aria-current="page">Images & Videos</a></nav></aside><main><h1>Images & Videos</h1><app-media-library /></main></div>`,
  styles: [`.media-shell{display:grid;grid-template-columns:230px minmax(0,1fr);min-height:100vh;background:#f8fafc;font:1rem system-ui}aside{background:#172033;color:white;padding:24px}nav{display:grid;gap:12px}a{color:inherit;padding:12px;text-decoration:none;border-radius:8px}a[aria-current]{background:#334155}main{padding:24px;min-width:0;color:#172033}@media(max-width:700px){.media-shell{grid-template-columns:1fr}aside{padding:16px}nav{display:flex;flex-wrap:wrap;gap:4px}main{padding:16px}}`]
})
export class AdminMediaComponent {
  @ViewChild(MediaLibraryComponent) library?: MediaLibraryComponent;
  canLeave() { return !this.library?.busy || window.confirm('Cancel the active upload and leave this page?'); }
  @HostListener('window:beforeunload', ['$event']) beforeUnload(event: BeforeUnloadEvent) { if (this.library?.busy) { event.preventDefault(); event.returnValue = ''; } }
}
