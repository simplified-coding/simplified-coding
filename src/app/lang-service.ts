import { Service } from '@angular/core';
import { of } from 'rxjs';

@Service()
export class LangService {
    currentLanguage$ = of('el-GR');
}
