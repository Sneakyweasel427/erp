import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { CustomersAgingComponent } from './aging.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ReceivablesComponentsModule } from '../../../receivables/components/components.module';

const routes: Routes = [
  {
    path: '',
    component: CustomersAgingComponent
  }
];

@NgModule({
  declarations: [CustomersAgingComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ReceivablesComponentsModule
  ]
})
export class AgingListModule { }
