import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { RequisitionCreateLoadingSkeletonComponent } from './loading-skeleton/requisition-create-loading-skeleton.component';
import { PageRequisitionCreateComponent } from './requisition-create.component';
import { PurchasingFormsModule } from '../../forms/forms.module';
import { PurchasingComponentsModule } from '../../components/components.module';



const routes: Routes = [
  {
    path: '',
    component: PageRequisitionCreateComponent
  }
];

@NgModule({
  declarations: [
    RequisitionCreateLoadingSkeletonComponent,
    PageRequisitionCreateComponent
  ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        RouterModule.forChild(routes),
        MaterialModule,
        SharedModule,
        PurchasingFormsModule,
        PurchasingComponentsModule,
    ],
  providers: []
})
export class RequisitionCreateModule { }
