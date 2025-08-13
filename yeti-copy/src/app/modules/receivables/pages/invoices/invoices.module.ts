import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { InvoicesPageComponent } from './invoices.component';
import { ReceivablesComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: InvoicesPageComponent
  }
];

@NgModule({
  declarations: [
    InvoicesPageComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ReceivablesComponentsModule
  ]
})

export class InvoicesListModule { }
