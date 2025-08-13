import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'batches',
    pathMatch: 'full'
  },
  {
    path: 'batches',
    loadChildren: () => import('./pages/batches/batches.module').then(m => m.BatchesListModule)
  },
  {
    path: 'batches/:id',
    loadChildren: () => import('./pages/production-batch-details/production-batch-details.module').then(m => m.ProductionBatchDetailsModule)
  },
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [
    RouterModule
  ],
  declarations: []
})
export class ProductionModule { }
