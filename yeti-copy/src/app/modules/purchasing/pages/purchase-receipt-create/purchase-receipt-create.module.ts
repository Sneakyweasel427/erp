import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { PurchaseReceiptCreateLoadingSkeletonComponent } from './loading-skeleton/purchase-receipt-create-loading-skeleton.component';
import { PurchasingFormsModule } from '../../forms/forms.module';
import { PurchasingComponentsModule } from '../../components/components.module';
import { PagePurchaseReceiptCreateComponent } from './purchase-receipt-create.component';



const routes: Routes = [
  {
    path: '',
    component: PagePurchaseReceiptCreateComponent
  }
];

@NgModule({
  declarations: [
    PurchaseReceiptCreateLoadingSkeletonComponent,
    PagePurchaseReceiptCreateComponent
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
export class PurchaseReceiptCreateModule { }
