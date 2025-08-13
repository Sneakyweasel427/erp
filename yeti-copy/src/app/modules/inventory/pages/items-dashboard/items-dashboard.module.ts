import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { InventoryComponentsModule } from '../../components/components.module';

import { ItemsDashboardComponent } from './items-dashboard.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';

const routes: Routes = [
  {
    path: '',
    component: ItemsDashboardComponent
  }
];

@NgModule({
  declarations: [ItemsDashboardComponent, LoadingSkeletonComponent],
  imports: [
    RouterModule.forChild(routes),
    MaterialModule,
    CommonModule,
    SharedModule,
    InventoryComponentsModule
  ],
  exports: [
    RouterModule
  ]
})
export class ItemsDashboardModule { }
