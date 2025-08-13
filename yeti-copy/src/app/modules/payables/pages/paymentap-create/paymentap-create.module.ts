import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../../shared/material.module';

import { PaymentapApCreateLoadingSkeletonComponent } from './loading-skeleton/paymentap-create-loading-skeleton.component';
import { SharedModule } from '../../../../shared/shared.module';
import { PayablesFormsModule } from '../../forms/forms.module';
import { PagePaymentApCreateComponent } from './paymentap-create.component';
import { BillsFormsService } from '../../forms/bills-forms.service';

const routes: Routes = [
  {
    path: '',
    component: PagePaymentApCreateComponent
  }
];

@NgModule({
  declarations: [
    PaymentapApCreateLoadingSkeletonComponent,
    PagePaymentApCreateComponent
  ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild(routes),
        MaterialModule,
        SharedModule,
        PayablesFormsModule,
    ],
  providers: [BillsFormsService]
})
export class PaymentApCreateModule { }
