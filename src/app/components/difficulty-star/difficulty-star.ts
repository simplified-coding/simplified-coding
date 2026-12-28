import { Component, effect, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matStarRateFillOutline } from '@ng-icons/material-symbols/outline';

@Component({
  imports: [NgIcon],
  providers: [provideIcons({ matStarRateFillOutline })],
  selector: 'app-difficulty-star',
  styleUrl: './difficulty-star.css',
  templateUrl: './difficulty-star.html',
})
export class DifficultyStar {
  count = input(1);
  protected readonly max = 5;

  constructor() {
    effect(() => {
      if (this.count() > this.max) throw new Error("Star Count exceeded maximum")
    })
  }

  protected getColor(i: number): string {
    if (i == 0 || i == 1) return "green"
    if (i == 2) return "yellow"
    return "red"
  }
}
