import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { PurchasingComponentsModule } from '../../components/components.module';

import { PurchasereceiptsPageComponent } from './purchase-receipts.component';

const routes: Routes = [
  {
    path: '',
    component: PurchasereceiptsPageComponent
  }
];

@NgModule({
  declarations: [
    PurchasereceiptsPageComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    PurchasingComponentsModule
  ]
})
export class PurchaseReceiptsModule { }
