import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ErpLayouComponent } from './layout/erp/erp.component';
import { AuthGuard } from './core/guards/auth.guard';
import { TicketingLayouComponent } from './layout/ticketing/ticketing.component';
import { PageNotFoundComponent } from './modules/generic/pages/page-not-found/page-not-found.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/dashboard/dashboard.module').then(m => m.DashboardModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'account',
    loadChildren: () => import('./modules/account/account.module').then(m => m.AccountModule)
  },
  {
    path: 'bank',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/banking/banking.module').then(m => m.BankingModule),
  },
  {
    path: 'claims',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/claims/claims.module').then(m => m.ClaimsModule),
    canActivate: [AuthGuard],
    // data: { permissions: 'claims.methods.read' }
  },
  {
    path: 'customers',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/customers/customers.module').then(m => m.CustomersModule),
    canActivate: [AuthGuard],
    // data: { permissions: 'customers.methods.read' }
  },
  {
    path: 'exemptions',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/exemptions/exemptions.module').then(m => m.ExemptionsModule),
    canActivate: [AuthGuard],
    // data: { permissions: 'exemptions.methods.read' }
  },
  {
    path: 'sales',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/sales/sales.module').then(m => m.SalesModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'gl',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/gl/gl.module').then(m => m.GlModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'receivables',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/receivables/receivables.module').then(m => m.ReceivablesModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'inventory',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/inventory/inventory.module').then(m => m.InventoryModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'returns',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/returns/returns.module').then(m => m.ReturnsModule),
    // canActivate: [AuthGuard],
    // data: { permissions: 'returns.methods.read' }
  },
  {
    path: 'vendors',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/vendors/vendors.module').then(m => m.VendorsModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'payables',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/payables/payables.module').then(m => m.PayablesModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'warehouse',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/warehouse/warehouse.module').then(m => m.WarehouseModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'leads',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/leads/leads.module').then(m => m.LeadsModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'purchasing',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/purchasing/purchasing.module').then(m => m.PurchasingModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'production',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/production/production.module').then(m => m.ProductionModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'ticketing',
    component: TicketingLayouComponent,
    loadChildren: () => import('./modules/ticketing/ticketing.module').then(m => m.TicketingModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'settings',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/settings/settings.module').then(m => m.SettingsModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'reports',
    component: ErpLayouComponent,
    loadChildren: () => import('./modules/reports/reports.module').then(m => m.ReportsModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'print',
    loadChildren: () => import('./modules/print/print.module').then(m => m.PrintModule),
    // canActivate: [AuthGuard]
  },
  {
    path: 'self-service',
    loadChildren: () => import('./modules/self-service/self-service.module').then(m => m.SelfServiceModule)
  },
  {
    path: '**',
    component: PageNotFoundComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    enableTracing: false,
    scrollPositionRestoration: 'enabled',
    relativeLinkResolution: 'legacy',
    initialNavigation: 'disabled'
})],
  exports: [RouterModule]
})
export class AppRoutingModule { }
