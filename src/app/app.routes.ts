import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home').then((m) => m.Home),
    data: { variant: 'general' },
  },
  {
    path: 'test',
    loadComponent: () => import('./features/home').then((m) => m.Home),
    data: { variant: 'test' },
  },
  {
    path: 'case/:slug',
    loadComponent: () => import('./features/case-study').then((m) => m.CaseStudy),
  },
  {
    path: 'blog',
    loadComponent: () => import('./features/blog-list').then((m) => m.BlogList),
  },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./features/blog-post').then((m) => m.BlogPostPage),
  },
  { path: '**', redirectTo: '' },
];
