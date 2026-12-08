import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { VisitorTrackingService } from '../../../../core/services/visitor-tracking.service';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookingComponent } from '../../../booking/pages/booking/booking.component';
import { StayOptionsComponent } from '../../components/stay-options/stay-options.component';
import { PhotoGalleryComponent } from '../../components/photo-gallery/photo-gallery.component';
import { HeroBannerComponent } from '../../components/hero-banner/hero-banner.component';
import { CampingScheduleComponent } from '../../components/camping-schedule/camping-schedule.component';
import { GoogleReviewsComponent } from '../../components/google-reviews/google-reviews.component';
import { BookingGuideComponent } from '../../components/booking-guide/booking-guide.component';
import { RestaurantComponent } from '../../components/restaurant/restaurant.component';
import { SiteFooterComponent } from '../../../../shared/components/site-footer/site-footer.component';
import { ScrollTopComponent } from '../../../../shared/components/scroll-top/scroll-top.component';
import { SectionLinkDirective } from '../../../../shared/directives/section-link.directive';
import { AboutVideoComponent } from '../../components/about-video/about-video.component';
import { NearbyPlacesComponent } from '../../components/nearby-places/nearby-places.component';
import { CampsiteEntertainmentComponent } from '../../components/campsite-entertainment/campsite-entertainment.component';
import { CurrencyPipe } from '@angular/common';
import { STAY_PRICING, BOOKING_TERMS } from '../../../../shared/constants/stay-pricing';

declare const fbq: any;
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, AboutVideoComponent, SectionLinkDirective, BookingComponent, StayOptionsComponent, PhotoGalleryComponent, HeroBannerComponent, CampingScheduleComponent, NearbyPlacesComponent, CampsiteEntertainmentComponent, GoogleReviewsComponent, BookingGuideComponent, RestaurantComponent, SiteFooterComponent, ScrollTopComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  readonly content = contentInject(SiteContentService);
  constructor(private readonly tracking: VisitorTrackingService) {}
  readonly pricing = STAY_PRICING;
  readonly terms = BOOKING_TERMS;
  menuOpen = false;
  bookingOpened = false;
  selectedStay = '';
  @ViewChild('bookingDialog', { static: true }) bookingDialog!: ElementRef<HTMLDialogElement>;
  @ViewChild('bookingForm') bookingForm?: BookingComponent;
  

  openBooking(stay?: string) {
      if (typeof fbq === 'function') {
    fbq('trackCustom', 'WhatsAppClick', {
      content_name: 'Camping Booking',
      contact_method: 'WhatsApp'
    });
  }
    if (this.bookingForm?.submitting) return;
    const currentStay=this.bookingForm?.stayPreference || this.selectedStay;
    if (stay && stay !== currentStay) {
      this.selectedStay = stay;
      if (this.bookingForm) {
        this.bookingForm.startNewRequest(stay);
      }
    }
    if(stay)this.selectedStay=stay;
    this.menuOpen = false;
    this.bookingOpened = true;
    this.bookingDialog.nativeElement.showModal();
    this.tracking.record('booking_open');
  }

  closeBooking() {
    if (!this.bookingForm?.submitting) this.bookingDialog.nativeElement.close();
  }

  cancelBooking(event: Event) {
    if (this.bookingForm?.submitting) event.preventDefault();
  }
}
