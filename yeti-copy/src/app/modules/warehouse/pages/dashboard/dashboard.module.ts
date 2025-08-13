import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { WarehouseDashboardComponent } from './dashboard.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { SharedModule } from '../../../../shared/shared.module';
import { WarehouseComponentsModule } from '../../components/components.module';
import { MaterialModule } from '../../../../shared/material.module';

const routes: Routes = [
  {
    path: '',
    component: WarehouseDashboardComponent
  }
];

@NgModule({
  declarations: [
    WarehouseDashboardComponent,
    LoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes),
    CommonModule,
    MaterialModule,
    WarehouseComponentsModule
  ],
  exports: [
    RouterModule
  ]
})
export class WarehouseDashboardModule { }
