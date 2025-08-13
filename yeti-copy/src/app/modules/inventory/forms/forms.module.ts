import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

import { AdjustmentBasicInfoFormComponent } from './adjustment-basic-info-form/adjustment-basic-info-form.component';
import { AdjustmentItemsFormComponent } from './adjustment-items-form/adjustment-items-form.component';
import { AdjustmentItemSearchComponent } from './adjustment-items-form/adjustment-item-search/adjustment-item-search.component';
import { TransferItemsFormComponent } from './transfer-items-form/transfer-items-form.component';
import { TransferItemSearchComponent } from './transfer-items-form/transfer-item-search/transfer-item-search.component';
import { TransferBasicInfoFormComponent } from './transfer-basic-info-form/transfer-basic-info-form.component';
import { ItemBasicInfoFormComponent } from './item-basic-info-form/item-basic-info-form.component';
import { ItemEcommSettingsFormComponent } from './item-ecomm-settings-form/item-ecomm-settings-form.component';
import { ItemPricingFormComponent } from './item-pricing-form/item-pricing-form.component';
import { ItemPurchasingFormComponent } from './item-purchasing-form/item-purchasing-form.component';
import { ItemRoyaltiesFormComponent } from './item-royalties-form/item-royalties-form.component';
import { ItemVendorFormComponent } from './item-vendor-form/item-vendor-form.component';
import { ItemClassificationFormComponent } from './item-classification-form/item-classification-form.component';
import { InventoryComponentsModule } from '../components/components.module';
import { ItemVendorSelectFormComponent } from './item-vendor-select-form/item-vendor-select-form.component';
import { ItemCreateBasicInfoFormComponent } from './item-create-basic-info-form/item-create-basic-info-form.component';
import { ComponentCreateBasicInfoFormComponent } from './component-create-basic-info-form/component-create-basic-info-form.component';
import { ComponentBasicInfoFormComponent } from './component-basic-info-form/component-basic-info-form.component';
import { ItemTypeFormComponent } from './item-type-form/item-type-form.component';
import { ComponentConstraintFormComponent } from './component-constraint-form/component-constraint-form.component';

@NgModule({
  declarations: [
    AdjustmentBasicInfoFormComponent,
    AdjustmentItemsFormComponent,
    AdjustmentItemSearchComponent,
    TransferItemsFormComponent,
    TransferItemSearchComponent,
    TransferBasicInfoFormComponent,
    ItemBasicInfoFormComponent,
    ItemEcommSettingsFormComponent,
    ItemPricingFormComponent,
    ItemPurchasingFormComponent,
    ItemRoyaltiesFormComponent,
    ItemVendorFormComponent,
    ItemClassificationFormComponent,
    ItemVendorSelectFormComponent,
    ItemCreateBasicInfoFormComponent,
    ItemTypeFormComponent,
    ComponentBasicInfoFormComponent,
    ComponentCreateBasicInfoFormComponent,
    ComponentConstraintFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    InventoryComponentsModule
  ],
  exports: [
    AdjustmentBasicInfoFormComponent,
    AdjustmentItemsFormComponent,
    TransferItemsFormComponent,
    TransferBasicInfoFormComponent,
    ItemBasicInfoFormComponent,
    ItemEcommSettingsFormComponent,
    ItemPricingFormComponent,
    ItemPurchasingFormComponent,
    ItemRoyaltiesFormComponent,
    ItemVendorFormComponent,
    ItemClassificationFormComponent,
    ItemVendorSelectFormComponent,
    ItemCreateBasicInfoFormComponent,
    ItemTypeFormComponent,
    ComponentBasicInfoFormComponent,
    ComponentCreateBasicInfoFormComponent,
    ComponentConstraintFormComponent
  ]
})
export class InventoryFormsModule { }
