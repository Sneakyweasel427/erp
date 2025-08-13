import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule} from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { CreditBasicInfoFormComponent } from './credit-basic-info-form/credit-basic-info-form.component';
import { CreditItemsFormComponent } from './credit-items-form/credit-items-form.component';
import { CreditDistributionFormComponent } from './credit-distribution-form/credit-distribution-form.component';
import { CreditOptionsFormComponent } from './credit-options-form/credit-options-form.component';
import { CreditSaleRepsFormComponent } from './credit-sale-reps-form/credit-sale-reps-form.component';
import { CreditConfirmationFormComponent } from './credit-confirmation-form/credit-confirmation-form.component';
import { InvoiceOrderFormComponent } from './invoice-order-form/invoice-order-form.component';
import { InvoiceCustomerFormComponent } from './invoice-customer-form/invoice-customer-form.component';
import { InvoiceItemsFormComponent } from './invoice-items-form/invoice-items-form.component';
import { InvoiceDistributionFormComponent } from './invoice-distribution-form/invoice-distribution-form.component';
import { InvoiceSalesRepFormComponent } from './invoice-sales-rep-form/invoice-sales-rep-form.component';
import { InvoiceConfirmationFormComponent } from './invoice-confirmation-form/invoice-confirmation-form.component';
import { SalesComponentsModule } from '../../sales/components/components.module';
import { ReceivablesCustomerSelectFormComponent } from './receivables-customer-select-form/receivables-customer-select-form.component';
import { ReceiptsBasicInfoFormComponent } from './receipts-basic-info-form/receipts-basic-info-form.component';
import { ReceiptsDetailsFormComponent } from './receipts-details-form/receipts-details-form.component';
import { ReceiptDocumentInfoFormComponent } from './receipts-details-form/receipt-document-info-form/receipt-document-info-form.component';
import { ReceiptApplyToFormComponent } from './receipts-details-form/receipt-apply-to-form/receipt-apply-to-form.component';
import { ReceiptRefundFormComponent } from './receipt-refund-form/receipt-refund-form.component';
@NgModule({
  declarations: [
    CreditBasicInfoFormComponent,
    CreditItemsFormComponent,
    CreditDistributionFormComponent,
    CreditOptionsFormComponent,
    CreditSaleRepsFormComponent,
    CreditConfirmationFormComponent,
    InvoiceOrderFormComponent,
    InvoiceCustomerFormComponent,
    InvoiceItemsFormComponent,
    InvoiceDistributionFormComponent,
    InvoiceSalesRepFormComponent,
    InvoiceConfirmationFormComponent,
    ReceivablesCustomerSelectFormComponent,
    ReceiptsBasicInfoFormComponent,
    ReceiptsDetailsFormComponent,
    ReceiptDocumentInfoFormComponent,
    ReceiptApplyToFormComponent,
    ReceiptRefundFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    SalesComponentsModule
  ],
  exports: [
    CreditBasicInfoFormComponent,
    CreditItemsFormComponent,
    CreditDistributionFormComponent,
    CreditOptionsFormComponent,
    CreditSaleRepsFormComponent,
    CreditConfirmationFormComponent,
    InvoiceOrderFormComponent,
    InvoiceCustomerFormComponent,
    InvoiceItemsFormComponent,
    InvoiceDistributionFormComponent,
    InvoiceSalesRepFormComponent,
    InvoiceConfirmationFormComponent,
    ReceivablesCustomerSelectFormComponent,
    ReceiptsBasicInfoFormComponent,
    ReceiptsDetailsFormComponent,
    ReceiptRefundFormComponent
  ]
})
export class ReceivablesFormsModule { }
