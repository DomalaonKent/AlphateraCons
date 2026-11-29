import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AboutComponent } from './pages/about/about.component';
import { ServicesComponent } from './pages/services/services.component';
import { ProjectsComponent } from './pages/projects/projects.component';
import { SrprojComponent } from './pages/projects/srproj/srproj.component';
import { RcprojComponent } from './pages/projects/rcproj/rcproj.component';
import { SlprojComponent } from './pages/projects/slproj/slproj.component';
import { ContactsComponent } from './pages/contacts/contacts.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    component: DashboardComponent,
    children: [
      { path: 'about', component: AboutComponent },
      { path: 'services', component: ServicesComponent },
      { path: 'projects', component: ProjectsComponent },
      { path: 'projects/1', component: SrprojComponent },   // Evacuation Project
      { path: 'projects/2', component: RcprojComponent },   // Road Concreting Project
      { path: 'projects/3', component: SlprojComponent },   // Solar Lights Project
      { path: 'contacts', component: ContactsComponent }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];