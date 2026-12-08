import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { DEFAULT_GAMES_GAMES } from '../../../../core/content/site-content.defaults';
﻿import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { NgZone, Optional } from '@angular/core';
@Component({ selector: 'app-games-slider', standalone: true, templateUrl: './games-slider.component.html', styleUrl: './games-slider.component.css' })
export class GamesSliderComponent implements AfterViewInit, OnDestroy {
  readonly content = contentInject(SiteContentService);
  constructor(@Optional() private readonly zone: NgZone | null = null) {}
  @ViewChild('viewport') private viewport?: ElementRef<HTMLDivElement>;
  private timer?: ReturnType<typeof setInterval>;
  autoplay = true;
  hovered = false;
  focused = false;
  get games(): typeof DEFAULT_GAMES_GAMES { return this.content.value('games', 'games', DEFAULT_GAMES_GAMES); }
  ngAfterViewInit() {
    if (typeof window === 'undefined') return;
    this.autoplay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = () => setInterval(() => {
      if (this.autoplay && !this.hovered && !this.focused && !document.hidden) {
        this.zone ? this.zone.run(() => this.slide(1)) : this.slide(1);
      }
    }, 4500);
    this.timer = this.zone ? this.zone.runOutsideAngular(start) : start();
  }
  ngOnDestroy() { clearInterval(this.timer); }
  slide(direction: number) {
    const viewport = this.viewport?.nativeElement;
    const card = viewport?.querySelector<HTMLElement>('.game-card');
    if (!viewport || !card) return;
    const gap = parseFloat(getComputedStyle(viewport).columnGap);
    const step = card.offsetWidth + gap;
    const count = Math.max(1, Math.round((viewport.clientWidth + gap) / step));
    const end = viewport.scrollWidth - viewport.clientWidth;
    if (end < 1) return;
    const left = direction > 0
      ? (viewport.scrollLeft >= end - 2 ? 0 : Math.min(end, viewport.scrollLeft + count * step))
      : (viewport.scrollLeft <= 2 ? end : Math.max(0, viewport.scrollLeft - count * step));
    viewport.scrollTo({ left, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
}
