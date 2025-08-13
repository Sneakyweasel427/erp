import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { WarehouseShippingListComponent } from './shipping-list.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { WarehouseComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: WarehouseShippingListComponent
  }
];

@NgModule({
  declarations: [
    WarehouseShippingListComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    WarehouseComponentsModule
  ]
})
export class WarehouseShippingListModule { }
