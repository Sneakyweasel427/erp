import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { DashboardComponent } from './dashboard.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';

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
    MaterialModule,
    CommonModule,
    SharedModule
  ],
  exports: [
    RouterModule
  ]
})
export class DashboardModule { }
