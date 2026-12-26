import { Service } from '@angular/core';

export interface JwtParts {
    header: string;
    body: string;
    signature: string | null;
}

@Service()
export class JwtService {
    private parseBase64(i: string): string {
        const standardB64 = i.replace(/-/g, '+').replace(/_/g, '/');
        const padded = standardB64.padEnd(standardB64.length + ((4 - (standardB64.length % 4)) % 4), '=');
        return atob(padded)
    }

    splitJwtIntoParts(jwt: string): JwtParts {
        const parts = jwt.split(".")
        if (parts.length == 2)
            return {header: this.parseBase64(parts[0]), body: this.parseBase64(parts[1]), signature: null}
        return {header: this.parseBase64(parts[0]), body: this.parseBase64(parts[1]), signature: this.parseBase64(parts[2])}
    }

    getExpirationTime(jwt: string): Date | null {
        const parts = this.splitJwtIntoParts(jwt);
        const body = JSON.parse(parts.body)
        return typeof body.exp === "number" ? new Date(body.exp * 1000) : null;
    }
}
