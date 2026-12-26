import { DOCUMENT, inject, Service } from '@angular/core';
import { AuthProvider } from './api/auth-provider';
import { environment } from '../environments/environment';
import { RedirectCommand, Router } from '@angular/router';
import { Observable, Subscription, timer } from 'rxjs';
import { ApiService } from './api-service';
import { JwtService } from './jwt-service';

@Service()
export class AuthService {
    private token: string | null = null;
    private refreshSubscription: Subscription | null = null;

    private readonly apiService = inject(ApiService);
    private readonly jwtService = inject(JwtService);

    authenticateWithProvider(provider: AuthProvider): string {
        return `${environment.API_GATEWAY}/auth/provider/${provider.slug}/login`
    };

    logout(): Observable<Object> {
        return this.apiService.getAuthLogOut()
    }

    private refreshToken() {
        this.apiService.getAuthToken().subscribe(t => {
            this.token = t

            const exp = this.jwtService.getExpirationTime(this.token)
            if (exp == null) return;

            timer(exp).subscribe(() => this.refreshToken())
        })
    }

    startRefreshToken() {

    }

    stopRefreshToken() {

    }
}
