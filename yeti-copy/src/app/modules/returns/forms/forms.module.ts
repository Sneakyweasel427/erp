import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { ReturnBasicInfoFormComponent } from './return-basic-info-form/return-basic-info-form.component';
import { ReturnItemsFormComponent } from './return-items-form/return-items-form.component';
import { ReturnShipUnitsFormComponent } from './return-ship-units-form/return-ship-units-form.component';
import { ReturnPickupFormComponent } from './return-pickup-form/return-pickup-form.component';
import { ReturnShippingFormComponent } from './return-shipping-form/return-shipping-form.component';

@NgModule({
  declarations: [
    ReturnBasicInfoFormComponent,
    ReturnItemsFormComponent,
    ReturnShipUnitsFormComponent,
    ReturnPickupFormComponent,
    ReturnShippingFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    ReturnBasicInfoFormComponent,
    ReturnItemsFormComponent,
    ReturnShipUnitsFormComponent,
    ReturnPickupFormComponent,
    ReturnShippingFormComponent,
  ]
})
export class RmaFormsModule { }
