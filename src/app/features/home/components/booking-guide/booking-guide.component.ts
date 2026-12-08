import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { DEFAULT_FAQS_SEARCHFAQS } from '../../../../core/content/site-content.defaults';
import { Component } from '@angular/core';
import { ADULT_NIGHT_TOTALS, BOOKING_TERMS, STAY_PRICING } from '../../../../shared/constants/stay-pricing';
import { CAMPSITE_SEARCH_FAQS } from '../../../../core/seo/campsite-search-faqs';

@Component({
  selector: 'app-booking-guide', standalone: true,
  templateUrl: './booking-guide.component.html', styleUrl: './booking-guide.component.css'
})
export class BookingGuideComponent {
  readonly content = contentInject(SiteContentService); readonly pricing = STAY_PRICING; readonly terms = BOOKING_TERMS; readonly adultTotals = ADULT_NIGHT_TOTALS; get searchFaqs(): typeof DEFAULT_FAQS_SEARCHFAQS { return this.content.value('faqs', 'searchFaqs', DEFAULT_FAQS_SEARCHFAQS); } }
