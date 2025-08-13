import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MaterialModule } from '../../../../shared/material.module';
import { CommonModule } from '@angular/common';

import { CreditsApDashboardComponent } from './creditsap-dashboard.component';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { SharedModule } from '../../../../shared/shared.module';
import { PayablesComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: CreditsApDashboardComponent
  }
];

@NgModule({
  declarations: [
    CreditsApDashboardComponent,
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
export class CreditsapDashboardModule { }
