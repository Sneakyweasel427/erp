import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../../shared/material.module';

import { BillCreateLoadingSkeletonComponent } from './loading-skeleton/bill-create-loading-skeleton.component';
import { PageBillCreateComponent } from './bill-create.component';
import { SharedModule } from '../../../../shared/shared.module';
import { PayablesFormsModule } from '../../forms/forms.module';
import { BillsFormsService } from '../../forms/bills-forms.service';

const routes: Routes = [
  {
    path: '',
    component: PageBillCreateComponent
  }
];

@NgModule({
  declarations: [
    BillCreateLoadingSkeletonComponent,
    PageBillCreateComponent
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
export class BillCreateModule { }
