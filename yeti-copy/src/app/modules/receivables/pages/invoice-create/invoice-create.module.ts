import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvoiceCreateComponent } from './invoice-create.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {RouterModule, Routes} from '@angular/router';
import {MaterialModule} from '../../../../shared/material.module';
import {SharedModule} from '../../../../shared/shared.module';
import {ReceivablesFormsModule} from '../../forms/receivables-forms.module';
import { InvoiceCreateLoadingSkeletonComponent } from './invoice-create-loading-skeleton/invoice-create-loading-skeleton.component';

const routes: Routes = [
  {
    path: '',
    component: InvoiceCreateComponent
  }
];

@NgModule({
  declarations: [
    InvoiceCreateComponent,
    InvoiceCreateLoadingSkeletonComponent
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
export class InvoiceCreateModule { }
