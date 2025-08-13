import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { RmaFormsModule } from '../../returns/forms/forms.module';

import { IdentificationFormComponent } from './identification-form/identification-form.component';
import { ReturnFormComponent } from './return-form/return-form.component';
import { PaymentFormComponent } from './payment-form/payment-form.component';

@NgModule({
  declarations: [
    IdentificationFormComponent,
    ReturnFormComponent,
    PaymentFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    RmaFormsModule
  ],
  exports: [
    IdentificationFormComponent,
    ReturnFormComponent,
    PaymentFormComponent
  ]
})
export class SelfServiceFormsModule { }
