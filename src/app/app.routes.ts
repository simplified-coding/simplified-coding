import { Routes } from '@angular/router';
import { HomePage } from './home-page/home-page';
import { AboutPage } from './about-page/about-page';
import { LoginPage } from './auth/login-page/login-page';
import { CallbackPage } from './auth/callback-page/callback-page';
import { CoursesPage } from './courses-page/courses-page';

export const routes: Routes = [
    {
        path: '',
        component: HomePage
    },
    {
        path: 'about',
        component: AboutPage
    },
    {
        path: 'auth/login',
        component: LoginPage
    },
    {
        path: 'auth/callback',
        component: CallbackPage
    },
    {
        path: 'courses',
        component: CoursesPage
    }
];
