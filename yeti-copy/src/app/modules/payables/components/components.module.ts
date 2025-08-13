import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../shared/material.module';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { BillDetailsComponent } from './bill-details/bill-details.component';
import { BillLoadingSkeletonComponent } from './bill-details/loading-skeleton/bill-loading-skeleton.component';
import { SharedModule } from '../../../shared/shared.module';
import { BillEditBasicInfoComponent } from './bill-details/bill-edit-basic-info/bill-edit-basic-info.component';
import { BillEditDistributionComponent } from './bill-details/bill-edit-distribution/bill-edit-distribution.component';
import { BillStatusIconComponent } from './bill-status-icon/bill-status-icon.component';
import { PayablesFormsModule } from '../forms/forms.module';
import { PaymentApLoadingSkeletonComponent } from './paymentap-details/loading-skeleton/paymentap-loading-skeleton.component';
import { PaymentApEditBasicInfoComponent } from './paymentap-details/paymentap-edit-basic-info/paymentap-edit-basic-info.component';
import { CreiditApLoadingSkeletonComponent } from './creditap-details/loading-skeleton/creiditap-loading-skeleton.component';
import { CreditApDetailsComponent } from './creditap-details/creditap-details.component';
import { PaymentApDetailsComponent } from './paymentap-details/paymentap-details.component';
import { CreditApEditDistributionComponent } from './creditap-details/creditap-edit-distribution/creditap-edit-distribution.component';
import { PaymentsApCollectionComponent } from './paymentsap-collection/paymentsap-collection.component';
import { CreditsApCollectionComponent } from './creditsap-collection/creditsap-collection.component';
import { BillsCollectionComponent } from './bills-collection/bills-collection.component';
import { CreditsApEditBasicInfoComponent } from './creditap-details/creditsap-edit-basic-info/creditsap-edit-basic-info.component';
import { PaymentApStatusIconComponent } from './paymentap-status-icon/paymentap-status-icon.component';
import { CreditApStatusIconComponent } from './creditap-status-icon/creditap-status-icon.component';

@NgModule({
  declarations: [
    BillDetailsComponent,
    BillLoadingSkeletonComponent,
    BillEditBasicInfoComponent,
    BillEditDistributionComponent,
    BillsCollectionComponent,
    BillStatusIconComponent,
    CreditApEditDistributionComponent,
    CreditApDetailsComponent,
    CreditApStatusIconComponent,
    CreiditApLoadingSkeletonComponent,
    CreditsApCollectionComponent,
    CreditsApEditBasicInfoComponent,
    PaymentApDetailsComponent,
    PaymentsApCollectionComponent,
    PaymentApStatusIconComponent,
    PaymentApLoadingSkeletonComponent,
    PaymentApEditBasicInfoComponent,
  ],
  imports: [
    CommonModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    RouterModule,
    PayablesFormsModule,
  ],
    exports: [
      BillDetailsComponent,
      PaymentApStatusIconComponent,
      PaymentApDetailsComponent,
      BillStatusIconComponent,
      CreditApDetailsComponent,
      CreditApStatusIconComponent,
      PaymentsApCollectionComponent,
      CreditsApCollectionComponent,
      BillsCollectionComponent
    ]
})

export class PayablesComponentsModule { }
