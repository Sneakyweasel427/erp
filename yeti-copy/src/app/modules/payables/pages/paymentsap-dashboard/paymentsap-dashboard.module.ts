import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { PaymentsapDashboardComponent } from './paymentsap-dashboard.component';
import { PayablesFormsModule } from '../../forms/forms.module';

const routes: Routes = [
  {
    path: '',
    component: PaymentsapDashboardComponent
  }
];

@NgModule({
  declarations: [
    PaymentsapDashboardComponent,
    LoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    PayablesFormsModule
  ],
  exports: [
    RouterModule
  ]
})
export class PaymentsApDashboardModule { }
