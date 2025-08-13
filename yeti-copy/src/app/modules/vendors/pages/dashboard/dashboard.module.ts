import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { DashboardComponent } from './dashboard.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { VendorComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: DashboardComponent
  }
];

@NgModule({
  declarations: [
    DashboardComponent,
    LoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    VendorComponentsModule
  ]
})
export class DashboardModule { }
