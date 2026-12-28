import { Component, inject } from '@angular/core';
import { CourseService } from '../course-service';
import { AsyncPipe } from '@angular/common';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { RouterLink } from '@angular/router';
import { DifficultyStar } from '../components/difficulty-star/difficulty-star';
import { NgIcon } from '@ng-icons/core';

@Component({
  imports: [AsyncPipe, HlmCardImports, HlmButtonImports, RouterLink, DifficultyStar, NgIcon],
  selector: 'app-courses-page',
  styleUrl: './courses-page.css',
  templateUrl: './courses-page.html',
})
export class CoursesPage {
  protected readonly courseService = inject(CourseService)
  protected readonly courses = this.courseService.getCourses().then(v => v.filter(c => c.visible));
}
