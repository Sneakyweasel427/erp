import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { AdjustmentsDashboardComponent } from './adjustments-dashboard.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { InventoryComponentsModule } from '../../components/components.module';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';

const routes: Routes = [
  {
    path: '',
    component: AdjustmentsDashboardComponent
  }
];

@NgModule({
  declarations: [AdjustmentsDashboardComponent, LoadingSkeletonComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    InventoryComponentsModule
  ],
  exports: [
    RouterModule
  ]
})
export class AdjustmentsDashboardModule { }
