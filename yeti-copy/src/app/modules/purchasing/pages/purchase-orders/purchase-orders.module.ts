import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { PurchasingComponentsModule } from '../../components/components.module';

import { PurchaseOrdersPageComponent } from './purchase-orders.component';

const routes: Routes = [
  {
    path: '',
    component: PurchaseOrdersPageComponent
  }
];

@NgModule({
  declarations: [
    PurchaseOrdersPageComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    PurchasingComponentsModule
  ]
})
export class PurchaseOrdersModule { }
