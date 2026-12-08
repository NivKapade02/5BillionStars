import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { DEFAULT_BANNER_SLIDES } from '../../../../core/content/site-content.defaults';
import { Component, NgZone, OnDestroy, OnInit, inject } from '@angular/core';

@Component({
  selector: 'app-hero-banner',
  standalone: true,
  templateUrl: './hero-banner.component.html',
  styleUrl: './hero-banner.component.css',
  host: { '[class.is-paused]': '!playing' }
})
export class HeroBannerComponent implements OnInit, OnDestroy {
  readonly content = contentInject(SiteContentService);
  get slides(): typeof DEFAULT_BANNER_SLIDES { return this.content.value('banner', 'slides', DEFAULT_BANNER_SLIDES); }
  private contentIndex = 0;
  get activeIndex() { return this.slides.length ? this.contentIndex % this.slides.length : 0; }
  set activeIndex(index: number) { this.contentIndex = Number.isFinite(index) ? Math.max(0, index) : 0; }
  previousIndex: number | null = null;
  playing = true;
  private readonly zone = inject(NgZone);
  private readonly motionQuery = typeof window === 'undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)');
  private timer?: number;
  private readonly onMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) this.pause();
  };

  ngOnInit() {
    if (!this.motionQuery) return;
    this.playing = !this.motionQuery.matches;
    this.motionQuery.addEventListener('change', this.onMotionChange);
    if (this.playing) this.startTimer();
  }

  ngOnDestroy() {
    this.stopTimer();
    this.motionQuery?.removeEventListener('change', this.onMotionChange);
  }

  advance() {
    if (!this.slides.length) return;
    this.previousIndex = this.activeIndex;
    this.activeIndex = (this.activeIndex + 1) % this.slides.length;
  }

  select(index: number) {
    this.pause();
    if (index !== this.activeIndex) {
      this.previousIndex = this.activeIndex;
      this.activeIndex = index;
    }
  }

  pause() {
    this.playing = false;
    this.stopTimer();
  }

  togglePlayback() {
    if (this.playing) this.pause();
    else {
      this.playing = true;
      this.startTimer();
    }
  }

  private startTimer() {
    this.stopTimer();
    this.zone.runOutsideAngular(() => {
      this.timer = window.setInterval(() => {
        if (!document.hidden) this.zone.run(() => this.advance());
      }, 5000);
    });
  }

  private stopTimer() {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.timer = undefined;
  }
}
