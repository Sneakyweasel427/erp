import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';

import { InvoiceDetailsComponent } from './invoice-details/invoice-details.component';
import { CreditDetailsComponent } from './credit-details/credit-details.component';
import { CreditLoadingSkeletonComponent } from './credit-details/credit-loading-skeleton/credit-loading-skeleton.component';
import { InvoiceLoadingSkeletonComponent } from './invoice-details/invoice-loading-skeleton/invoice-loading-skeleton.component';
import { CreditsCollectionComponent } from './credits-collection/credits-collection.component';
import { InvoiceItemsPreviewComponent } from './invoices-collection/items-preview/items-preview.component';
import { InvoicesCollectionComponent } from './invoices-collection/invoices-collection.component';
import { CreditItemsPreviewComponent } from './credits-collection/items-preview/items-preview.component';
import { CreditStatusIconComponent } from './credit-status-icon/credit-status-icon.component';
import { InvoiceStatusIconComponent } from './invoice-status-icon/invoice-status-icon.component';
import { ReceiptsCollectionComponent } from './receipts-collection/receipts-collection.component';

@NgModule({
  declarations: [
    InvoiceDetailsComponent,
    InvoiceItemsPreviewComponent,
    InvoicesCollectionComponent,
    InvoiceLoadingSkeletonComponent,
    InvoiceStatusIconComponent,
    CreditDetailsComponent,
    CreditLoadingSkeletonComponent,
    CreditsCollectionComponent,
    CreditItemsPreviewComponent,
    CreditStatusIconComponent,
    ReceiptsCollectionComponent,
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
    InvoiceDetailsComponent,
    InvoicesCollectionComponent,
    InvoiceStatusIconComponent,
    CreditDetailsComponent,
    CreditsCollectionComponent,
    CreditStatusIconComponent,
    ReceiptsCollectionComponent,
  ]
})
export class ReceivablesComponentsModule { }
