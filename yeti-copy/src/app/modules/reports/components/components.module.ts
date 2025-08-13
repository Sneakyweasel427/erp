import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';

import { ReportsComponent } from './reports/reports.component';
import { ReportParamsComponent } from './report-params/report-params.component';

@NgModule({
  declarations: [
    ReportsComponent,
    ReportParamsComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    ReactiveFormsModule
  ],
  exports: [
    ReportsComponent
  ]
})
export class ReportsComponentsModule { }
