import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

import { CustomerOptionsFormComponent } from './customer-options-form/customer-options-form.component';
import { CustomerSalesRepsFormComponent } from './customer-sales-reps-form/customer-sales-reps-form.component';
import { CustomerBasicInfoFormComponent } from './customer-basic-info-form/customer-basic-info-form.component';

@NgModule({
  declarations: [
    CustomerOptionsFormComponent,
    CustomerSalesRepsFormComponent,
    CustomerBasicInfoFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    CustomerOptionsFormComponent,
    CustomerSalesRepsFormComponent,
    CustomerBasicInfoFormComponent
  ]
})
export class CustomerFormsModule { }
