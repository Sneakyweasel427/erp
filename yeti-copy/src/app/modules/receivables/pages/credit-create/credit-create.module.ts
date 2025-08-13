import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CreditCreateComponent } from './credit-create.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {ReceivablesFormsModule} from '../../forms/receivables-forms.module';
import {SharedModule} from '../../../../shared/shared.module';
import {MaterialModule} from '../../../../shared/material.module';
import { CreditCreateLoadingSkeletonComponent } from './credit-create-loading-skeleton/credit-create-loading-skeleton.component';
import {RouterModule, Routes} from '@angular/router';

const routes: Routes = [
  {
    path: '',
    component: CreditCreateComponent
  }
];


@NgModule({
  declarations: [
    CreditCreateComponent,
    CreditCreateLoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    RouterModule.forChild(routes),
    SharedModule,
    ReceivablesFormsModule
  ]
})
export class CreditCreateModule { }
