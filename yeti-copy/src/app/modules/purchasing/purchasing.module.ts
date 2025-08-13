import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  {
    path: 'requisitions',
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full'
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/requisitions/requisitions.module').then(m => m.RequisitionsModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/requisition-create/requisition-create.module').then(m => m.RequisitionCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/requisition-details/requisition-details.module').then(m => m.RequisitionDetailsModule)
      }
    ]
  },
  {
    path: 'shipments',
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full'
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/commercial-invoices/commercial-invoices.module').then(m => m.CommercialInvoicesModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/commercial-invoice-create/commercial-invoice-create.module').then(m => m.CommercialInvoiceCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/commercial-invoice-details/commercial-invoice-details.module').then(m => m.CommercialInvoiceDetailsModule)
      }
    ]
  },
  {
    path: 'receipts',
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full'
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/purchase-receipts/purchase-receipts.module').then(m => m.PurchaseReceiptsModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/purchase-receipt-create/purchase-receipt-create.module').then(m => m.PurchaseReceiptCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/purchase-receipt-details/purchase-receipt-details.module').then(m => m.PurchaseReceiptDetailsModule)
      }
    ]
  },
  {
    path: 'purchase-orders',
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full'
      },
      {
        path: 'list',
        loadChildren: () => import('./pages/purchase-orders/purchase-orders.module').then(m => m.PurchaseOrdersModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/purchase-order-create/purchase-order-create.module').then(m => m.PurchaseOrderCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/purchase-order-details/purchase-order-details.module').then(m => m.PurchaseOrderDetailsModule)
      }
    ]
  },
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule],
})
export class PurchasingModule {}
