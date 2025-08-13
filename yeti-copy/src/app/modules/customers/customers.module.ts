import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthGuard } from 'src/app/core/guards/auth.guard';


const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'customers'
  },
  {
    path: 'customers',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.DashboardModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/customers/customers.module').then(m => m.CustomersListModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/customer-create/customer-create.module').then(m => m.CustomerCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/customer-details/customer-details.module').then(m => m.CustomerDetailsModule)
      }
    ]
  },
  {
    path: 'statements',
    loadChildren: () => import('./pages/statements/statements.module').then(m => m.StatementsListModule),
    canActivate: [AuthGuard],
    data: { permissions: 'customers.properties.stats.amtbaldue.read' }
  },
  {
    path: 'aging',
    loadChildren: () => import('./pages/aging/aging.module').then(m => m.AgingListModule)
  },
  {
    path: 'reports',
    loadChildren: () => import('../reports/pages/reports/reports.module').then(m => m.ReportsModule)
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule],
})
export class CustomersModule {
}
