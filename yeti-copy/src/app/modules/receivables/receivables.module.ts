import { NgModule } from '@angular/core';
import {RouterModule, Routes} from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'invoices',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/invoices-dashboard/invoices-dashboard.module').then(m => m.InvoicesDashboardModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/invoice-create/invoice-create.module').then(m => m.InvoiceCreateModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/invoices/invoices.module').then(m => m.InvoicesListModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/invoice-details/invoice-details.module').then(m => m.InvoiceDetailsModule)
      },
    ]
  },
  {
    path: 'credits',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/credits-dashboard/credits-dashboard.module').then(m => m.CreditsDashboardModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/credit-create/credit-create.module').then(m => m.CreditCreateModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/credits/credits.module').then(m => m.CreditsListModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/credit-details/credit-details.module').then(m => m.CreditDetailsModule)
      },
    ]
  },
  {
    path: 'receipts',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/receipts/receipts.module').then(m => m.ReceiptsListModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/receipt-create/receipt-create.module').then(m => m.ReceiptCreateModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/receipts/receipts.module').then(m => m.ReceiptsListModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/receipt-details/receipt-details.module').then(m => m.ReceiptDetailsModule)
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
export class ReceivablesModule { }
