import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.DashboardModule)
  },
  {
    path: 'list',
    loadChildren: () => import('./pages/leads/leads.module').then(m => m.LeadsModule)
  },
  {
    path: 'create',
    loadChildren: () => import('./pages/lead-create/lead-create.module').then(m => m.LeadCreateModule)
  },
  {
    path: ':id',
    loadChildren: () => import('./pages/lead-details/lead-details.module').then(m => m.LeadDetailsModule)
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule],
})
export class LeadsModule { }
