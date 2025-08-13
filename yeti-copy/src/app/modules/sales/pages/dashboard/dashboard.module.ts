import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';

import { DashboardComponent } from './dashboard.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { SalesComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: DashboardComponent
  }
];

@NgModule({
  declarations: [DashboardComponent, LoadingSkeletonComponent],
  imports: [
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    CommonModule,
    SalesComponentsModule
  ],
  exports: [
    RouterModule
  ]
})
export class DashboardModule { }
