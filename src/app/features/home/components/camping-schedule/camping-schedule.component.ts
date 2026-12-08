import { inject as contentInject } from '@angular/core';
import { SiteContentService } from '../../../../core/services/site-content.service';
import { DEFAULT_SCHEDULE_DAYS } from '../../../../core/content/site-content.defaults';
import { Component } from '@angular/core';

import { GamesSliderComponent } from '../games-slider/games-slider.component';

interface ScheduleEvent {
  step: string;
  time: string;
  datetime: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  icon: string;
  points?: string[];
  meals?: { title: string; description: string; vegetarian: boolean }[];
}

@Component({
  selector: 'app-camping-schedule',
  standalone: true,
  imports: [GamesSliderComponent],
  templateUrl: './camping-schedule.component.html',
  styleUrl: './camping-schedule.component.css'
})
export class CampingScheduleComponent {
  readonly content = contentInject(SiteContentService);
  readonly outdoorGames = ['Cricket', 'Volleyball', 'Football', 'Badminton', 'Dart', 'Basketball'];
  readonly indoorGames = ['Carrom', 'Chess', 'Ludo', 'Cross', 'Cards', 'UNO cards'];
  get days(): { label: string; subtitle: string; icon: string; events: ScheduleEvent[] }[] { return this.content.value('schedule', 'days', DEFAULT_SCHEDULE_DAYS); }
}
