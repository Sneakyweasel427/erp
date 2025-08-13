import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../shared/material.module';
import { RouterModule } from '@angular/router';

import { SharedModule } from '../../../shared/shared.module';
import { RequisitionStatusIconComponent } from './requisiton-status-icon/requisition-status-icon.component';
import { RequisitionDetailsComponent } from './requisition-details/requisition-details.component';
import { CommercialInvoiceStatusIconComponent } from './commercial-invoice-status-icon/commercial-invoice-status-icon.component';
import { RequisitionEditBasicInfoComponent } from './requisition-details/requisition-edit-basic-info/requisition-edit-basic-info.component';
import { RequisitionLoadingSkeletonComponent } from './requisition-details/loading-skeleton/requisition-loading-skeleton.component';
import { PurchasingFormsModule } from '../forms/forms.module';
import { RequisitionItemsComponent } from './requisition-items/requisition-items.component';
import { RequisitionItemsSearchComponent } from './requisitions-items-search/requisition-items-search.component';
import { RequisitionEditItemsComponent } from './requisition-details/requisition-edit-items/requisition-edit-items.component';
import { CommercialInvoiceDetailsComponent } from './commercial-invoice-details/commercial-invoice-details.component';
import { CILoadingSkeletonComponent } from './commercial-invoice-details/loading-skeleton/loading-skeleton.component';
import { CIEditDetailsComponent } from './commercial-invoice-details/edit-details/edit-details.component';
import { CIEditItemsComponent } from './commercial-invoice-details/edit-items/edit-items.component';
import { PurchaseReceiptStatusIconComponent } from './purchase-receipt-status-icon/purchase-receipt-status-icon.component';
import { PurchaseReceiptLoadingSkeletonComponent } from './purchase-receipt-details/loading-skeleton/purchase-receipt-loading-skeleton.component';
import { PurchaseReceiptDetailsComponent } from './purchase-receipt-details/purchase-receipt-details.component';
import { PurchaseReceiptInvoiceSearchComponent } from './purchase-receipt-invoice-search/purchase-receipt-invoice-search.component';
import { PurchasingReceiptItemsSearchComponent } from './purchase-receipt-items-search/purchase-receipt-items-search.component';
import { PurchasingReceiptItemsComponent } from './purchase-receipt-items/purchase-receipt-items.component';
import { PurchaseReceiptEditItemsComponent } from './purchase-receipt-details/purchase-receipt-edit-items/purchase-receipt-edit-items.component';
import { PurchaseReceiptEditInfoComponent } from './purchase-receipt-details/purchase-receipt-edit-info/purchase-receipt-edit-info.component';
import { PurchaseOrdersCollectionComponent } from './purchase-orders-collection/purchase-orders-collection.component';
import { PurchaseOrderStatusIconComponent } from './purchase-order-status-icon/purchase-order-status-icon.component';
import { POItemsPreviewComponent } from './purchase-orders-collection/items-preview/items-preview.component';
import { POLineitemStatusIconComponent } from './purchase-order-lineitem-status-icon/purchase-order-lineitem-status-icon.component';
import { POShippingStatusComponent } from './purchase-order-shipping-status/purchase-order-shipping-status.component';
import { PurchaseReceiptsComponent } from './purchase-receipts-collection/purchase-receipts.component';
import { PurchaseReceiptsItemsPreviewComponent } from './purchase-receipts-collection/items-preview/items-preview.component';

@NgModule({
  declarations: [
    RequisitionStatusIconComponent,
    RequisitionDetailsComponent,
    RequisitionLoadingSkeletonComponent,
    RequisitionEditBasicInfoComponent,
    RequisitionEditItemsComponent,
    RequisitionItemsComponent,
    RequisitionItemsSearchComponent,
    CommercialInvoiceDetailsComponent,
    CILoadingSkeletonComponent,
    CIEditDetailsComponent,
    CIEditItemsComponent,
    CommercialInvoiceStatusIconComponent,
    PurchaseReceiptStatusIconComponent,
    PurchaseReceiptLoadingSkeletonComponent,
    PurchaseReceiptDetailsComponent,
    PurchaseReceiptInvoiceSearchComponent,
    PurchasingReceiptItemsSearchComponent,
    PurchasingReceiptItemsComponent,
    PurchaseReceiptEditItemsComponent,
    PurchaseReceiptEditInfoComponent,
    PurchaseOrdersCollectionComponent,
    PurchaseOrderStatusIconComponent,
    POItemsPreviewComponent,
    POShippingStatusComponent,
    POLineitemStatusIconComponent,
    PurchaseReceiptsComponent,
    PurchaseReceiptsItemsPreviewComponent
  ],
  imports: [
    CommonModule,
    PurchasingFormsModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    RouterModule
  ],
  exports: [
    RequisitionStatusIconComponent,
    RequisitionDetailsComponent,
    RequisitionItemsSearchComponent,
    RequisitionItemsComponent,
    CommercialInvoiceDetailsComponent,
    CommercialInvoiceStatusIconComponent,
    PurchaseReceiptStatusIconComponent,
    PurchaseReceiptLoadingSkeletonComponent,
    PurchaseReceiptDetailsComponent,
    PurchaseReceiptInvoiceSearchComponent,
    PurchasingReceiptItemsComponent,
    PurchasingReceiptItemsSearchComponent,
    PurchaseReceiptEditItemsComponent,
    PurchaseReceiptEditInfoComponent,
    PurchaseOrdersCollectionComponent,
    PurchaseOrderStatusIconComponent,
    POLineitemStatusIconComponent,
    POShippingStatusComponent,
    PurchaseReceiptsComponent,
    PurchaseReceiptsItemsPreviewComponent
  ]
})

export class PurchasingComponentsModule {}
