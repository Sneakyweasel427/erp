import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.DashboardModule)
  },
  {
    path: 'list',
    loadChildren: () => import('./pages/returns/returns.module').then(m => m.ReturnsListModule)
  },
  {
    path: 'create',
    loadChildren: () => import('./pages/return-create/return-create.module').then(m => m.ReturnCreateModule)
  },
  {
    path: ':id',
    loadChildren: () => import('./pages/return-details/return-details.module').then(m => m.ReturnDetailsModule)
  }
];

@NgModule({
    imports: [
        RouterModule.forChild(routes)
    ],
    exports: [RouterModule],
})
export class ReturnsModule {
}

