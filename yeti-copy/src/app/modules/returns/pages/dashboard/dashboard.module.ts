import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { DashboardComponent } from './dashboard.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ReturnsComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: DashboardComponent
  }
];

@NgModule({
  declarations: [DashboardComponent, LoadingSkeletonComponent],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes),
    MaterialModule,
    CommonModule,
    ReturnsComponentsModule
  ],
  exports: [
    RouterModule
  ]
})
export class DashboardModule { }
