import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { CICreateLoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { PageCommercialInvoiceCreateComponent } from './commercial-invoice-create.component';
import { PurchasingFormsModule } from '../../forms/forms.module';
import { PurchasingComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: PageCommercialInvoiceCreateComponent
  }
];

@NgModule({
  declarations: [
    CICreateLoadingSkeletonComponent,
    PageCommercialInvoiceCreateComponent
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
export class CommercialInvoiceCreateModule { }
