import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { WarehouseShippingCollectionComponent } from './warehouse-shipping-collection/warehouse-shipping-collection.component';
import { WarehouseShippingItemsPreviewComponent } from './warehouse-shipping-collection/items-preview/warehouse-shipping-items-preview.component';
import { WarehouseOrderStatusIconComponent } from './warehouse-order-status-icon/warehouse-order-status-icon.component';
import { ShippingStatusIconComponent } from './shipping-status-icon/shipping-status-icon.component';

@NgModule({
  declarations: [
    ShippingStatusIconComponent,
    WarehouseShippingCollectionComponent,
    WarehouseShippingItemsPreviewComponent,
    WarehouseOrderStatusIconComponent,
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule
  ],
  exports: [
    ShippingStatusIconComponent,
    WarehouseOrderStatusIconComponent,
    WarehouseShippingCollectionComponent,
  ]
})
export class WarehouseComponentsModule { }
