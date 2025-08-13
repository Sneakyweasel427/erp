import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { VendorComponentsModule } from './components/components.module';
import { AddressBookModule } from '../address-book/address-book.module';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'vendors',
    pathMatch: 'full'
  },
  {
    path: 'vendors',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/dashboard/dashboard.module').then(m => m.DashboardModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/vendors/vendors.module').then(m => m.VendorsModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/vendor-create/vendor-create.module').then(m => m.VendorCreateModule),
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/vendor-details/vendor-details.module').then(m => m.VendorDetailsModule)
      }
    ]
  },
  {
    path: 'statements',
    loadChildren: () => import('./pages/vendor-statements/vendor-statements.module').then(m => m.VendorStatementsModule)
  },
  {
    path: 'aging',
    loadChildren: () => import('./pages/vendors-aging/vendors-aging.module').then(m => m.VendorsAgingModule)
  },
  {
    path: 'reports',
    loadChildren: () => import('../reports/pages/reports/reports.module').then(m => m.ReportsModule)
  }
];

@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    VendorComponentsModule,
    AddressBookModule
  ],
  exports: [RouterModule]
})
export class VendorsModule { }
