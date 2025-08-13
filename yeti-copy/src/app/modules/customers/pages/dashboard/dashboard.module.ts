import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';

import { DashboardComponent } from './dashboard.component';
import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { CustomerComponentsModule } from '../../components/components.module';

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
    SharedModule,
    CustomerComponentsModule
  ],
  exports: [
    RouterModule
  ]
})
export class DashboardModule { }
