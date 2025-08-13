import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';

import { RequisitionBasicInfoFormComponent } from './requisition-basic-info-form/requisition-basic-info-form.component';
import { RequisitionItemFormComponent } from './requisition-item-form/requisition-item-form.component';
import { CIBasicInfoFormComponent } from './ci-basic-info-form/ci-basic-info-form.component';
import { CILineItemFormComponent } from './ci-lineitem-form/ci-lineitem-form.component';
import { PurchasingReceiptMiscFormComponent } from './purchasing-receipt-misc-form/purchasing-receipt-misc-form.component';
import { PurchasingReceiptItemFormComponent } from './purchasing-receipt-items-and-misc-form/purchasing-receipt-item-form.component';
import { PurchaseReceiptInfoFormComponent } from './purchase-receipt-info-form/purchase-receipt-info-form.component';
import { CIItemsFormComponent } from './ci-items-form/ci-items-form.component';
import { CIShipUnitsFormComponent } from './ci-ship-units-form/ci-ship-units-form.component';
import { POVendorFormComponent } from './po-vendor-form/po-vendor-form.component';
import { POBillingFormComponent } from './po-billing-form/po-billing-form.component';
import { POShippingFormComponent } from './po-shipping-form/po-shipping-form.component';
import { POSettingsFormComponent } from './po-settings-form/po-settings-form.component';
import { POItemsFormComponent } from './po-items-form/po-items-form.component';
import { POContactFormComponent } from './po-contact-form/po-contact-form.component';
import { POLineItemFormComponent } from './po-lineitem-form/po-lineitem-form.component';
import { CIShipUnitsSettingsFormComponent } from './ci-ship-units-settings-form/ci-ship-units-settings-form.component';

@NgModule({
  declarations: [
    RequisitionBasicInfoFormComponent,
    RequisitionItemFormComponent,
    CIBasicInfoFormComponent,
    CILineItemFormComponent,
    CIItemsFormComponent,
    CIShipUnitsFormComponent,
    CIShipUnitsSettingsFormComponent,
    PurchasingReceiptItemFormComponent,
    PurchasingReceiptMiscFormComponent,
    PurchaseReceiptInfoFormComponent,
    POVendorFormComponent,
    POBillingFormComponent,
    POShippingFormComponent,
    POSettingsFormComponent,
    POItemsFormComponent,
    POContactFormComponent,
    POLineItemFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    RequisitionBasicInfoFormComponent,
    RequisitionItemFormComponent,
    CIBasicInfoFormComponent,
    CILineItemFormComponent,
    CIItemsFormComponent,
    CIShipUnitsSettingsFormComponent,
    CIShipUnitsFormComponent,
    PurchasingReceiptItemFormComponent,
    PurchasingReceiptMiscFormComponent,
    PurchaseReceiptInfoFormComponent,
    POVendorFormComponent,
    POBillingFormComponent,
    POShippingFormComponent,
    POSettingsFormComponent,
    POItemsFormComponent,
    POContactFormComponent,
    POLineItemFormComponent
  ]
})
export class PurchasingFormsModule { }
