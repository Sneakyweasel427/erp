import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { CreditApComponent } from './creditsap.component';
import { PayablesComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: CreditApComponent
  }
];

@NgModule({
  declarations: [CreditApComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    PayablesComponentsModule
  ],
  exports: [
    CreditApComponent
  ]
})
export class CreditsApModule { }
