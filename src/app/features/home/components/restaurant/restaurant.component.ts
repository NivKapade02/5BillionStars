import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { DEFAULT_RESTAURANT_MENU } from '../../../../core/content/site-content.defaults';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

import { NgZone, Optional } from '@angular/core';

interface RestaurantDish {
  alt?: string;
  name: string;
  category: string;
  label: string;
  badge: string;
  image: string;
  description: string;
  price: number | null;
  vegetarian: boolean;
}

@Component({ selector: 'app-restaurant', standalone: true, templateUrl: './restaurant.component.html', styleUrl: './restaurant.component.css' })
export class RestaurantComponent implements AfterViewInit, OnDestroy {
  readonly content = contentInject(SiteContentService);
  constructor(@Optional() private readonly zone: NgZone | null = null) {}
  @ViewChild('menuViewport') private menuViewport?: ElementRef<HTMLDivElement>;
  private slideTimer?: ReturnType<typeof setInterval>;
  autoplay = true;
  pointerPaused = false;
  focusPaused = false;
  firstVisibleIndex = 0;
  visibleCount = 3;

  ngAfterViewInit() {
    if (typeof window === 'undefined') return;
    this.autoplay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    queueMicrotask(() => this.updateSlidePosition());
    const start = () => setInterval(() => {
      if (this.autoplay && !this.pointerPaused && !this.focusPaused && !document.hidden) {
        this.zone ? this.zone.run(() => this.slideMenu(1)) : this.slideMenu(1);
      }
    }, 4500);
    this.slideTimer = this.zone ? this.zone.runOutsideAngular(start) : start();
  }

  ngOnDestroy() { clearInterval(this.slideTimer); }

  selectCategory(category: string) {
    this.selectedCategory = category;
    this.firstVisibleIndex = 0;
    this.menuViewport?.nativeElement.scrollTo({ left: 0, behavior: 'instant' });
  }

  updateSlidePosition() {
    const viewport = this.menuViewport?.nativeElement;
    const card = viewport?.querySelector<HTMLElement>('.food-card');
    if (!viewport || !card) return;
    const gap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
    const step = card.getBoundingClientRect().width + gap;
    if (step <= 0) return;
    this.visibleCount = Math.max(1, Math.round((viewport.clientWidth + step - card.offsetWidth) / step));
    this.firstVisibleIndex = Math.round(viewport.scrollLeft / step);
  }

  slideMenu(direction: number) {
    const viewport = this.menuViewport?.nativeElement;
    const card = viewport?.querySelector<HTMLElement>('.food-card');
    if (!viewport || !card) return;
    const gap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
    const step = card.getBoundingClientRect().width + gap;
    if (step <= 0) return;
    const count = Math.max(1, Math.round((viewport.clientWidth + gap) / step));
    const end = viewport.scrollWidth - viewport.clientWidth;
    if (end < 1) return;
    const currentIndex = Math.round(viewport.scrollLeft / step);
    const left = direction > 0
      ? (viewport.scrollLeft >= end - 2 ? 0 : Math.min(end, (currentIndex + count) * step))
      : (viewport.scrollLeft <= 2 ? end : Math.max(0, (currentIndex - count) * step));
    // Avoid mobile smooth-scroll / scroll-snap conflicts when tapping either arrow.
    const instant = window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    viewport.scrollTo({ left, behavior: instant ? 'instant' : 'smooth' });
  }

  get lastVisibleIndex() { return Math.min(this.filteredMenu.length, this.firstVisibleIndex + this.visibleCount); }
  readonly categories = ['All', 'Thalis', 'Vegetarian', 'Non-vegetarian', 'Breakfast & bites', 'Barbecue', 'Drinks'];
  selectedCategory = 'All';
  get menu(): RestaurantDish[] { return this.content.value('restaurant', 'menu', DEFAULT_RESTAURANT_MENU); }
  enquiryUrl(name: string) { return 'https://wa.me/918624908808?text=' + encodeURIComponent('Hello, I would like to ask about ' + name + ' at your restaurant.'); }
  get filteredMenu() { return this.selectedCategory === 'All' ? this.menu : this.menu.filter(item => item.category === this.selectedCategory); }
}
