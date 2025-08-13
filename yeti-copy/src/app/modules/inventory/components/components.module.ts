import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

import { ItemCostsModalComponent } from './item-costs/item-costs-modal.component';
import { ItemInventoryModalComponent } from './item-inventory/item-inventory-modal.component';
import { ItemPoModalComponent } from './item-po-modal/item-po-modal.component';
import { SearchVendorFormComponent } from './search-vendor-form/search-vendor-form.component';
import { SelectVendorModalComponent } from './select-vendor-modal/select-vendor-modal.component';
import { ItemGalleryComponent } from './item-gallery/item-gallery.component';
import { ItemDownloadComponent } from './item-download/item-download.component';
import { ItemImagesLightboxComponent } from './item-images-lightbox/item-images-lightbox.component';
import { ItemStatusIconComponent } from './item-status-icon/item-status-icon.component';
import { ItemPkModalComponent } from './item-pk-modal/item-pk-modal.component';
import { ItemSoModalComponent } from './item-so-modal/item-so-modal.component';
import { AdjustmentsStatusIconComponent } from './adjustments-status-icon/adjustments-status-icon.component';
import { AdjustmentsCollectionComponent } from './adjustments-collection/adjustments-collection.component';
import { AdjustmentItemsPreviewComponent } from './adjustments-collection/adjustment-items-preview/adjustment-items-preview.component';
import { TransfersStatusIconComponent } from './transfers-status-icon/transfers-status-icon.component';
import { TransfersCollectionComponent } from './transfers-collection/transfers-collection.component';
import { TransferItemsPreviewComponent } from './transfers-collection/transfer-items-preview/transfer-items-preview.component';
import { ItemBuilderModalComponent } from './item-builder-modal/item-builder-modal.component';
import { ItemBuilderComponent } from './item-builder/item-builder.component';

@NgModule({
  declarations: [
    ItemCostsModalComponent,
    ItemInventoryModalComponent,
    ItemSoModalComponent,
    ItemPoModalComponent,
    ItemPkModalComponent,
    ItemBuilderComponent,
    ItemBuilderModalComponent,
    SearchVendorFormComponent,
    SelectVendorModalComponent,
    ItemGalleryComponent,
    ItemDownloadComponent,
    ItemImagesLightboxComponent,
    ItemStatusIconComponent,
    AdjustmentsStatusIconComponent,
    AdjustmentsCollectionComponent,
    AdjustmentItemsPreviewComponent,
    TransfersStatusIconComponent,
    TransfersCollectionComponent,
    TransferItemsPreviewComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    ItemCostsModalComponent,
    ItemInventoryModalComponent,
    ItemSoModalComponent,
    ItemPoModalComponent,
    ItemPkModalComponent,
    ItemBuilderComponent,
    ItemBuilderModalComponent,
    ItemGalleryComponent,
    SearchVendorFormComponent,
    SelectVendorModalComponent,
    ItemDownloadComponent,
    ItemStatusIconComponent,
    AdjustmentsStatusIconComponent,
    AdjustmentsCollectionComponent,
    AdjustmentItemsPreviewComponent,
    TransfersStatusIconComponent,
    TransfersCollectionComponent,
    TransferItemsPreviewComponent
  ]
})
export class InventoryComponentsModule { }
