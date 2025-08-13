import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';

import { BillsDashboardComponent } from './bills-dashboard.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { PayablesComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: BillsDashboardComponent
  }
];

@NgModule({
  declarations: [
    BillsDashboardComponent,
    LoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    PayablesComponentsModule
  ],
  exports: [
    RouterModule
  ]
})
export class BillsDashboardModule { }
