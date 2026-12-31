import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home').then((m) => m.Home),
  },
  {
    path: 'apps',
    loadComponent: () => import('./features/apps').then((m) => m.Apps),
  },
  {
    path: 'work',
    loadComponent: () => import('./features/past-work').then((m) => m.PastWork),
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
  {
    path: 'contact',
    loadComponent: () => import('./features/contact').then((m) => m.Contact),
  },
  {
    path: 'sitemap',
    loadComponent: () => import('./features/site-map').then((m) => m.SiteMap),
  },
  { path: '**', redirectTo: '' },
];
