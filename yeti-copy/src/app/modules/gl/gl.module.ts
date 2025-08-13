import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'accounts',
    loadChildren: () => import('./pages/gl-accounts/gl-accounts.module').then(m => m.AccountsListModule)
  },
  {
    path: 'journal',
    children: [
      {
        path: '',
        loadChildren: () => import('./pages/gl-journal/gl-journal.module').then(m => m.GlJournalListModule)
      },
      {
        path: 'create',
        loadChildren: () => import('./pages/gl-journal-create/gl-journal-create.module').then(m => m.GlJournalCreateModule)
      },
      {
        path: ':id',
        loadChildren: () => import('./pages/gl-journal-details/gl-journal-details.module').then(m => m.GlJournalDetailsModule)
      }
    ]
  },
  {
    path: 'trial-balance',
    loadChildren: () => import('./pages/gl-trial-balance/gl-trial-balance.module').then(m => m.GlTrialBalanceListModule)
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
  exports: [
    RouterModule
  ]
})
export class GlModule { }
