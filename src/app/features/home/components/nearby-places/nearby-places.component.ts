import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { DEFAULT_NEARBY_STARGAZINGTARGETS, DEFAULT_NEARBY_PLACES } from '../../../../core/content/site-content.defaults';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, NgZone, ViewChild } from '@angular/core';

interface NearbyPlace {
  alt?: string;
  name: string;
  image: string;
  location: string;
  query: string;
  travelTime: string;
  trek?: boolean;
  externalActivity?: boolean;
}

@Component({
  selector: 'app-nearby-places',
  standalone: true,
  templateUrl: './nearby-places.component.html',
  styleUrl: './nearby-places.component.css'
})
export class NearbyPlacesComponent {
  readonly content = contentInject(SiteContentService);
  @ViewChild('stargazingSlides') private stargazingSlides?: ElementRef<HTMLElement>;
  @ViewChild('nearbySlides') private nearbySlides?: ElementRef<HTMLElement>;
  autoplayPaused = false;
  nearbyAutoplayPaused = false;
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.autoplayPaused = reducedMotion.matches;
      this.nearbyAutoplayPaused = reducedMotion.matches;
      this.zone.runOutsideAngular(() => {
        const timer = window.setInterval(() => {
          if (reducedMotion.matches || document.hidden) return;
          const sliders = [
            { element: this.stargazingSlides?.nativeElement, paused: this.autoplayPaused, region: '.stargazing-slider', pauseOnHover: true },
            { element: this.nearbySlides?.nativeElement, paused: this.nearbyAutoplayPaused, region: '.nearby-shell', pauseOnHover: false }
          ];
          for (const { element: slider, paused, region: selector, pauseOnHover } of sliders) {
            const region = slider?.closest(selector);
            if (!slider || !region || paused || (pauseOnHover && region.matches(':hover'))
              || slider.contains(document.activeElement)) continue;
            const bounds = slider.getBoundingClientRect();
            if (bounds.bottom > 0 && bounds.top < window.innerHeight) this.slideCards(slider, 1);
          }
        }, 4500);
        this.destroyRef.onDestroy(() => window.clearInterval(timer));
      });
    });
  }

  get stargazingTargets(): typeof DEFAULT_NEARBY_STARGAZINGTARGETS { return this.content.value('nearby', 'stargazingTargets', DEFAULT_NEARBY_STARGAZINGTARGETS); }

  slideCards(slider: HTMLElement, direction: number): void {
    const lastSlide = slider.scrollWidth - slider.clientWidth;
    const atEnd = slider.scrollLeft >= lastSlide - 2;
    const atStart = slider.scrollLeft <= 2;
    const card = slider.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + (parseFloat(getComputedStyle(slider).columnGap) || 0) : slider.clientWidth;
    const left = direction > 0 && atEnd ? 0
      : direction < 0 && atStart ? lastSlide
      : slider.scrollLeft + direction * step;
    slider.scrollTo({ left });
  }

  get places(): NearbyPlace[] { return this.content.value('nearby', 'places', DEFAULT_NEARBY_PLACES); }

  imageUrl(file: string) { return file.startsWith('https://') ? file : '/assets/images/nearplaces/' + encodeURIComponent(file); }
  mapUrl(query: string) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query); }
  directionsUrl(query: string) {
    return 'https://www.google.com/maps/dir/?api=1&origin=18.634388%2C73.503226&destination=' + encodeURIComponent(query) + '&travelmode=driving';
  }
}
