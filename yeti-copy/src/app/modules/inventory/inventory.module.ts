import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./pages/items-dashboard/items-dashboard.module').then(m => m.ItemsDashboardModule)
  },
  {
    path: 'items',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/items-dashboard/items-dashboard.module').then(m => m.ItemsDashboardModule),
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/items/items.module').then(m => m.ItemsListModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/item-create/item-create.module').then(m => m.ItemCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/item-details/item-details.module').then(m => m.ItemDetailsModule)
      }
    ]
  },
  {
    path: 'components',
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'list'
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/components-list/components-list.module').then(m => m.ComponentsListModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/component-create/component-create.module').then(m => m.ComponentCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/component-details/component-details.module').then(m => m.ComponentDetailsModule)
      }
    ]
  },
  {
    path: 'transfers',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/transfers-dashboard/transfers-dashboard.module').then(m => m.TransfersDashboardModule),
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/transfers/transfers.module').then(m => m.TransfersListModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/transfer-create/transfer-create.module').then(m => m.TransferCreateModule)
      },
      {
        path: 'details/:id',
        loadChildren: () => import('./pages/transfer-details/transfer-details.module').then(m => m.TransferDetailsModule)
      }
    ]
  },
  {
    path: 'adjustments',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/adjustments-dashboard/adjustments-dashboard.module').then(m => m.AdjustmentsDashboardModule),
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/adjustments/adjustments.module').then(m => m.AdjustmentsListModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/adjustment-create/adjustment-create.module').then(m => m.AdjustmentCreateModule)
      },
      {
        path: 'details/:id',
        loadChildren: () => import('./pages/adjustment-details/adjustment-details.module').then(m => m.AdjustmentDetailsModule)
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
  declarations: [
  ]
})
export class InventoryModule { }
