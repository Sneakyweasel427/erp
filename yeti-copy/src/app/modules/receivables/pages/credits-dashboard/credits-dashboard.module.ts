import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { ReceivablesComponentsModule } from '../../components/components.module';

import { CreditsDashboardComponent } from './credits-dashboard.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';

const routes: Routes = [
  {
    path: '',
    component: CreditsDashboardComponent
  }
];

@NgModule({
  declarations: [CreditsDashboardComponent, LoadingSkeletonComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    ReceivablesComponentsModule
  ],
  exports: [
    RouterModule
  ]
})
export class CreditsDashboardModule { }
