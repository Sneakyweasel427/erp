import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { TransfersDashboardComponent } from './transfers-dashboard.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { InventoryComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: TransfersDashboardComponent
  }
];

@NgModule({
  declarations: [TransfersDashboardComponent, LoadingSkeletonComponent],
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
export class TransfersDashboardModule { }
