import { Component, DOCUMENT, inject, Signal } from '@angular/core';
import { AuthProvider } from '../../api/auth-provider';
import { AuthService } from '../../auth-service';
import { ApiService } from '../../api-service';
import { toSignal } from '@angular/core/rxjs-interop';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmButtonGroupImports } from '@spartan-ng/helm/button-group';

@Component({
  imports: [HlmCardImports, HlmButtonImports, HlmButtonGroupImports],
  selector: 'app-login-page',
  styleUrl: './login-page.css',
  templateUrl: './login-page.html',
})
export class LoginPage {
  private readonly authService = inject(AuthService)
  private readonly apiService = inject(ApiService)
  private readonly document = inject(DOCUMENT)

  protected providers: Signal<AuthProvider[]>
    = toSignal(this.apiService.getAuthProviderLisit(), {initialValue: []})

  protected loginWith(provider: AuthProvider) {
    const url = this.authService.authenticateWithProvider(provider)
    this.document.location.href = url;
  }
}
