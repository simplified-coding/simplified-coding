import { afterNextRender, Component, inject } from '@angular/core';
import { RedirectCommand, Router } from '@angular/router';
import { AuthService } from '../../auth-service';

@Component({
  imports: [],
  selector: 'app-callback-page',
  styleUrl: './callback-page.css',
  templateUrl: './callback-page.html',
})
export class CallbackPage {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  constructor() {
    afterNextRender(() => {
      this.router.navigate(['/'])
      // this.authService.refreshToken()
    })
  }
}
