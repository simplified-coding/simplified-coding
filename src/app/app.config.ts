import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';
import { provideHttpClient } from '@angular/common/http';
import { CourseService } from './course-service';

import * as devIconsPlain from '@ng-icons/devicon/plain';
import * as devIconsOriginal from '@ng-icons/devicon/original';
import { provideIcons } from '@ng-icons/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideSpartanHlm(),
    provideHttpClient(),
    provideIcons({...devIconsPlain, ...devIconsOriginal}),
    provideAppInitializer(async () => {
      const courseService = inject(CourseService);
      await courseService.initialize();
      await courseService.sync();
    })
  ]
};
