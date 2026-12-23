import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home').then((m) => m.Home),
  },
  {
    path: 'projects',
    loadComponent: () => import('./features/projects').then((m) => m.Projects),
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
    path: 'about',
    loadComponent: () => import('./features/about').then((m) => m.About),
  },
  {
    path: 'sitemap',
    loadComponent: () => import('./features/site-map').then((m) => m.SiteMap),
  },
  { path: '**', redirectTo: '' },
];
