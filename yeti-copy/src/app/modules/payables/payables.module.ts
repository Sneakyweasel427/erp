import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'bills',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/bills-dashboard/bills-dashboard.module').then(m => m.BillsDashboardModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/bills/bills.module').then(m => m.BillsModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/bill-create/bill-create.module').then(m => m.BillCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/bill-details/bill-details.module').then(m => m.BillDetailsModule)
      }
    ]
  },
  {
    path: 'creditsap',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/creditsap-dashboard/creditsap-dashboard.module').then(m => m.CreditsapDashboardModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/creditsap/creditsap.module').then(m => m.CreditsApModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/creditap-create/creditap-create.module').then(m => m.CreditApCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/creditap-details/creditap-details.module').then(m => m.CreditApDetailsModule)
      }
    ]
  },
  {
    path: 'reports',
    loadChildren: () => import('../reports/pages/reports/reports.module').then(m => m.ReportsModule)
  },
  {
    path: 'payments',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/paymentsap-dashboard/paymentsap-dashboard.module').then(m => m.PaymentsApDashboardModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/paymentap-create/paymentap-create.module').then(m => m.PaymentApCreateModule)
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/paymentsap/paymentsap.module').then(m => m.PaymentsApModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/paymentap-details/paymentap-details.module').then(m => m.PaymentApDetailsModule)
      },
    ]
  },
];

@NgModule({
  declarations: [],
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [
    RouterModule
  ]
})
export class PayablesModule {}
