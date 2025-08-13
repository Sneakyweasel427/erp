import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'shipping',
    pathMatch: 'full'
  },
  {
    path: 'shipping',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.WarehouseDashboardModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/shipping-list/shipping-list.module').then(m => m.WarehouseShippingListModule)
      },
      {
        path: 'orders/:id',
        loadChildren: () => import('./pages/order-details/order-details.module').then(m => m.WarehouseOrderDetailsModule)
      },
      {
        path: 'shipments/:id',
        loadChildren: () => import('./pages/shipment-details/shipment-details.module').then(m => m.ShipmentDetailsModule)
      },
    ]
  },
  {
    path: 'reports',
    loadChildren: () => import('../reports/pages/reports/reports.module').then(m => m.ReportsModule)
  }
];

@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class WarehouseModule { }
