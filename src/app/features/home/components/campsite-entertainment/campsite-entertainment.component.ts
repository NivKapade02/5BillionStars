import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { DEFAULT_ENTERTAINMENT_EXPERIENCES } from '../../../../core/content/site-content.defaults';
import { Component, ElementRef, inject, NgZone, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-campsite-entertainment',
  standalone: true,
  templateUrl: './campsite-entertainment.component.html',
  styleUrl: './campsite-entertainment.component.css'
})
export class CampsiteEntertainmentComponent implements OnInit, OnDestroy {
  readonly content = contentInject(SiteContentService);
  private readonly zone = inject(NgZone);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly motionQuery = typeof window === 'undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)');
  private timer?: number;
  playing = true;
  private readonly onMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) { this.playing = false; this.stopTimer(); }
  };

  ngOnInit(): void {
    if (!this.motionQuery) return;
    this.playing = !this.motionQuery.matches;
    this.motionQuery.addEventListener('change', this.onMotionChange);
    if (this.playing) this.startTimer();
  }

  ngOnDestroy(): void {
    this.stopTimer();
    this.motionQuery?.removeEventListener('change', this.onMotionChange);
  }

  togglePlayback(): void {
    this.playing = !this.playing;
    if (this.playing) this.startTimer(); else this.stopTimer();
  }

  selectExperience(index: number): void {
    this.selectedIndex = index;
    if (this.playing) this.startTimer();
  }

  private startTimer(): void {
    this.stopTimer();
    this.zone.runOutsideAngular(() => {
      this.timer = window.setInterval(() => {
        const host = this.element.nativeElement;
        const bounds = host.getBoundingClientRect();
        if (document.hidden || bounds.bottom <= 0 || bounds.top >= window.innerHeight
          || host.querySelector('.experience-options')?.contains(document.activeElement)) return;
        this.zone.run(() => this.selectedIndex = (this.selectedIndex + 1) % this.experiences.length);
      }, 4500);
    });
  }

  private stopTimer(): void {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.timer = undefined;
  }

  get experiences(): typeof DEFAULT_ENTERTAINMENT_EXPERIENCES { return this.content.value('entertainment', 'experiences', DEFAULT_ENTERTAINMENT_EXPERIENCES); }
  private contentIndex = 0;
  get selectedIndex() { return this.experiences.length ? this.contentIndex % this.experiences.length : 0; }
  set selectedIndex(index: number) { this.contentIndex = Number.isFinite(index) ? Math.max(0, index) : 0; }
  get selected() { return this.experiences[this.selectedIndex % this.experiences.length]; }
}
