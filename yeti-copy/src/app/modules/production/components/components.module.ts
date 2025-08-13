import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../shared/material.module';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../../shared/shared.module';
import { BatchStatusIconComponent } from './production-batch-status-icon/production-batch-status-icon.component';
import { ProductionBatchDetailsComponent } from './production-batch-details/production-batch-details.component';
import { ProductionBatchLoadingSkeletonComponent } from './production-batch-details/loading-skeleton/loading-skeleton.component';


@NgModule({
  declarations: [
    BatchStatusIconComponent,
    ProductionBatchDetailsComponent,
    ProductionBatchLoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    RouterModule
  ],
  exports: [
    BatchStatusIconComponent,
    ProductionBatchDetailsComponent
  ]
})

export class ProductionComponentsModule {}
