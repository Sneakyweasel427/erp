import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { PayablesComponentsModule } from '../../components/components.module';
import { PaymentsApComponent } from './paymentsap.component';

const routes: Routes = [
  {
    path: '',
    component: PaymentsApComponent
  }
];

@NgModule({
  declarations: [PaymentsApComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    PayablesComponentsModule
  ],
  exports: [
    PaymentsApComponent
  ]
})
export class PaymentsApModule { }
