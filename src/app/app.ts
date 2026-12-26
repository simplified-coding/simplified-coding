import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { HlmNavigationMenuImports } from '@spartan-ng/helm/navigation-menu';
import { HlmToasterImports } from '@spartan-ng/helm/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDrawerImports } from '@spartan-ng/helm/drawer';

@Component({
  imports: [RouterOutlet, HlmToasterImports, HlmNavigationMenuImports, RouterLink, RouterLinkActive, HlmDrawerImports, HlmButtonImports],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('simplified-coding');
}
