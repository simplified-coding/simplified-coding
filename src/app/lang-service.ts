import { inject, LOCALE_ID, Service } from '@angular/core';
import { of } from 'rxjs';

@Service()
export class LangService {
    private readonly currentLocale = inject(LOCALE_ID);

    currentLanguage$ = of(this.currentLocale);
}
