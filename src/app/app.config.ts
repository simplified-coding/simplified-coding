import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';
import { provideHttpClient } from '@angular/common/http';
import { CourseService } from './course-service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideSpartanHlm(),
    provideHttpClient(),
    provideAppInitializer(async () => {
      const courseService = inject(CourseService);
      await courseService.initialize();
      await courseService.sync();

      await courseService.getCourses();
    })
  ]
};
