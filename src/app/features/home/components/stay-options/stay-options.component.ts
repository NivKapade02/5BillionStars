import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { DEFAULT_STAYS_STAYS } from '../../../../core/content/site-content.defaults';
import { Component, EventEmitter, Output } from '@angular/core';

import { BOOKING_TERMS, STAY_PRICING } from '../../../../shared/constants/stay-pricing';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-stay-options',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './stay-options.component.html',
  styleUrl: './stay-options.component.css'
})
export class StayOptionsComponent {
  readonly content = contentInject(SiteContentService);
  readonly terms = BOOKING_TERMS;
  @Output() bookStay = new EventEmitter<string>();
  readonly amenityIcons = ['bi-house-door', 'bi-moon-stars', 'bi-layers', 'bi-grid', 'bi-heart', 'bi-stars'];
  get stays(): typeof DEFAULT_STAYS_STAYS { return this.content.value('stays', 'stays', DEFAULT_STAYS_STAYS); }
}

