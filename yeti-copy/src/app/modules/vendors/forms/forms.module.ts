import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';

import { VendorsSettingsFormComponent } from './vendors-settings-form/vendors-settings-form.component';
import { VendorsPurchasingSettingsFormComponent } from './vendors-purchasing-settings-form/vendors-purchasing-settings-form.component';
import { VendorBasicInfoFormComponent } from './vendor-basic-info-form/vendor-basic-info-form.component';

@NgModule({
  declarations: [
    VendorBasicInfoFormComponent,
    VendorsSettingsFormComponent,
    VendorsPurchasingSettingsFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    VendorBasicInfoFormComponent,
    VendorsSettingsFormComponent,
    VendorsPurchasingSettingsFormComponent
  ]
})
export class VendorsFormsModule { }
