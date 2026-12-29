import { Routes } from '@angular/router';
import { LoginPage } from './features/auth/login-page/login-page';
import { DashboardPage } from './features/dashboard/dashboard-page/dashboard-page';
import { PeoplePage } from './features/people/people-page/people-page';
import { PersonFormPage } from './features/people/person-form-page/person-form-page';
import { PhotoPage } from './features/people/photo-page/photo-page';
import { GenerateCardPage } from './features/cards/generate-card-page/generate-card-page';
import { CardPreviewPage } from './features/cards/card-preview-page/card-preview-page';
import { CardsPage } from './features/cards/cards-page/cards-page';
import { CardDetailPage } from './features/cards/card-detail-page/card-detail-page';
import { AppShell } from './shared/layout/app-shell/app-shell';

export const routes: Routes = [
  { path: 'login', component: LoginPage },
  {
    path: '',
    component: AppShell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      { path: 'inicio', component: DashboardPage },
      { path: 'personas', component: PeoplePage },
      { path: 'personas/nueva', component: PersonFormPage },
      { path: 'personas/:id/editar', component: PersonFormPage },
      { path: 'personas/:id/foto', component: PhotoPage },
      { path: 'personas/:id/carnet', component: GenerateCardPage },
      { path: 'carnets', component: CardsPage },
      { path: 'carnets/:id/vista-previa', component: CardPreviewPage },
      { path: 'carnets/:id', component: CardDetailPage },
    ],
  },
  { path: '**', redirectTo: 'inicio' },
];
