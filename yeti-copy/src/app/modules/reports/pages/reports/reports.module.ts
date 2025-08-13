import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { PageReportsComponent } from './reports.component';
import { ReportsComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: PageReportsComponent
  },
];

@NgModule({
  declarations: [
    PageReportsComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ReportsComponentsModule
  ]
})
export class ReportsModule { }
