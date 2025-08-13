import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { BatchesListComponent } from './batches.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { BatchItemsPreviewComponent } from './batch-items-preview/batch-items-preview.component';
import { ProductionComponentsModule } from '../../components/components.module';


const routes: Routes = [
  {
    path: '',
    component: BatchesListComponent
  }
];

@NgModule({
  declarations: [BatchesListComponent, BatchItemsPreviewComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ProductionComponentsModule
  ]
})
export class BatchesListModule {}
