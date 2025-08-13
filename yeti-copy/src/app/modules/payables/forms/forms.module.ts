import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { BillsBasicInfoFormComponent } from './bills-basic-info-form/bills-basic-info-form.component';
import { PaymentsapDetailsFormComponent } from './paymentsap-details-form/paymentsap-details-form.component';
import { CreditsApBasicInfoFormComponent } from './creditsap-basic-info-form/creditsap-basic-info-form.component';
import { PaymentsapBasicInfoFormComponent } from './paymentsap-basic-info-form/paymentsap-basic-info-form.component';
import { PayablesVendorSelectFormComponent } from './payables-vendor-select-form/payables-vendor-select-form.component';
import { PayablesDistributionFormComponent } from './payables-distribution-form/payables-distribution-form.component';
import { PaymentsApDocumentInfoFormComponent } from './paymentsap-details-form/paymentsap-document-info-form/paymentsap-document-info-form.component';
import { CreditsapBillSelectFormComponent } from './creditsap-bill-select-form/creditsap-bill-select-form.component';
import { PaymentsApMiscFormComponent } from './paymentsap-details-form/paymentsap-misc-form/paymentsap-misc-form.component';
import { PaymentapApplyToFormComponent } from './paymentsap-details-form/paymentap-apply-to-form/paymentap-apply-to-form.component';

@NgModule({
  declarations: [
    BillsBasicInfoFormComponent,
    PaymentsapDetailsFormComponent,
    PaymentsapBasicInfoFormComponent,
    CreditsApBasicInfoFormComponent,
    PayablesVendorSelectFormComponent,
    PayablesDistributionFormComponent,
    PaymentsApDocumentInfoFormComponent,
    CreditsapBillSelectFormComponent,
    PaymentsApMiscFormComponent,
    PaymentapApplyToFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    BillsBasicInfoFormComponent,
    PaymentsapDetailsFormComponent,
    CreditsApBasicInfoFormComponent,
    PaymentsapBasicInfoFormComponent,
    PayablesVendorSelectFormComponent,
    PayablesDistributionFormComponent,
    PaymentsApDocumentInfoFormComponent,
    CreditsapBillSelectFormComponent,
  ]
})
export class PayablesFormsModule { }
