import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { DEFAULT_EVENTS_EVENTS } from '../../../../core/content/site-content.defaults';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-events', standalone: true, imports: [RouterLink],
  templateUrl: './events.component.html', styleUrl: './events.component.css'
})
export class EventsComponent {
  readonly content = contentInject(SiteContentService);
  get events(): typeof DEFAULT_EVENTS_EVENTS { return this.content.value('events', 'events', DEFAULT_EVENTS_EVENTS); }
  enquiryUrl(event?: { name: string; date: string }): string {
    const occasion = event ? `${event.name} on ${event.date}` : 'an upcoming celebration';
    return 'https://wa.me/918624908808?text=' + encodeURIComponent(`Hello, I would like to enquire about ${occasion} at 5 Billion Stars. Please share availability, the event programme, meal inclusions, the full tent/cottage quote and booking terms. Our group size is: `);
  }
}
