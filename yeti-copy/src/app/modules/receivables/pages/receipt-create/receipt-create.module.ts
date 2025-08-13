import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { ReceiptCreateComponent } from './receipt-create.component';
import { ReceivablesFormsModule } from '../../forms/receivables-forms.module';
import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';


const routes: Routes = [
  {
    path: '',
    component: ReceiptCreateComponent
  }
];

@NgModule({
  declarations: [
    ReceiptCreateComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    ReceivablesFormsModule
  ]
})
export class ReceiptCreateModule { }
