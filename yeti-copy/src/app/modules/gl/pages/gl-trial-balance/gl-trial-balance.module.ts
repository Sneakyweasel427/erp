import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GlTrialBalanceListComponent } from './gl-trial-balance.component';
import {RouterModule, Routes} from '@angular/router';
import {SharedModule} from '../../../../shared/shared.module';
import {MaterialModule} from '../../../../shared/material.module';
import {GLComponentsModule} from '../../components/components.module';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';

const routes: Routes = [
  {
    path: '',
    component: GlTrialBalanceListComponent
  }
];

@NgModule({
  declarations: [
    GlTrialBalanceListComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    GLComponentsModule,
    FormsModule,
    ReactiveFormsModule
  ],
  exports: [
    GlTrialBalanceListComponent
  ]
})
export class GlTrialBalanceListModule { }
