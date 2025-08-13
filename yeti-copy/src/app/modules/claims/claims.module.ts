import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.DashboardModule)
  },
  {
    path: 'list',
    loadChildren: () => import('./pages/claims/claims.module').then(m => m.ClaimsListModule)
  },
  {
    path: 'create',
    loadChildren: () => import('./pages/claim-create/claim-create.module').then(m => m.ClaimCreateModule)
  },
  {
    path: ':id',
    loadChildren: () => import('./pages/claim-details/claim-details.module').then(m => m.ClaimDetailsModule)
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class ClaimsModule { }
