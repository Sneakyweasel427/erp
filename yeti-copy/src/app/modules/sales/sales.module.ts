import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.DashboardModule)
  },
  {
    path: 'orders',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.DashboardModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/orders/orders.module').then(m => m.OrdersListModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/order-create/order-create.module').then(m => m.OrderCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/order-details/order-details.module').then(m => m.OrderDetailsModule)
      }
    ]
  },
  {
    path: 'drafts',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/order-drafts/order-drafts.module').then(m => m.OrderDraftsModule)
      }
    ]
  },
  {
    path: 'projects',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/projects/projects.module').then(m => m.ProjectsListModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/project-create/project-create.module').then(m => m.ProjectCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/project-details/project-details.module').then(m => m.ProjectDetailsModule)
      }
    ]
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
  declarations: []
})
export class SalesModule { }

