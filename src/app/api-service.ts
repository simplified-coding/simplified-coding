import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { AuthProvider } from './api/auth-provider';
import { map, Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Service()
export class ApiService {
    private http = inject(HttpClient);

    private base = environment["API_GATEWAY"];

    getAuthProviderLisit(): Observable<AuthProvider[]> {
        return this.http.get<AuthProvider[]>(`${this.base}/auth/provider/list`);
    }

    getAuthLogOut(): Observable<Object> {
        return this.http.get(`${this.base}/auth/logout`);
    }

    getAuthToken(): Observable<string> {
        interface TokenDto { accessToken: string };
        return this.http.get<TokenDto>(`${this.base}/auth/token`, {
            withCredentials: true
        }).pipe(map(o => o.accessToken));
    }
}
