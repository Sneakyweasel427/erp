import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { CustomerFormsModule } from '../forms/forms.module';

import { CustomerDetailsComponent } from './customer-details/customer-details.component';
import { CustomerAddCreditCardComponent } from './customer-details/customer-add-credit-card/customer-add-credit-card.component';
import { CustomerAddCreditRatingComponent } from './customer-details/customer-add-credit-rating/customer-add-credit-rating.component';
import { CustomerEditBasicInfoComponent } from './customer-details/customer-edit-basic-info/customer-edit-basic-info.component';
import { CustomerEditCreditRatingComponent } from './customer-details/customer-edit-credit-rating/customer-edit-credit-rating.component';
import { CustomerEditEdiConnectionComponent } from './customer-details/customer-edit-edi-connection/customer-edit-edi-connection.component';
import { CustomerEditGLProcessingSettingsComponent } from './customer-details/customer-edit-gl-processing-settings/customer-edit-gl-processing-settings.component';
import { CustomerEditPaymentSettingsComponent } from './customer-details/customer-edit-payment-settings/customer-edit-payment-settings.component';
import { CustomerEditSalesRepsComponent } from './customer-details/customer-edit-sales-reps/customer-edit-sales-reps.component';
import { CustomerLoadingSkeletonComponent } from './customer-details/loading-skeleton/customer-loading-skeleton.component';
import { CustomerStatusIconComponent } from './customer-status-icon/customer-status-icon.component';

@NgModule({
  declarations: [
    CustomerDetailsComponent,
    CustomerAddCreditCardComponent,
    CustomerAddCreditRatingComponent,
    CustomerEditBasicInfoComponent,
    CustomerEditCreditRatingComponent,
    CustomerEditEdiConnectionComponent,
    CustomerEditGLProcessingSettingsComponent,
    CustomerEditPaymentSettingsComponent,
    CustomerEditSalesRepsComponent,
    CustomerLoadingSkeletonComponent,
    CustomerStatusIconComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    CustomerFormsModule
  ],
  exports: [
    CustomerDetailsComponent,
    CustomerStatusIconComponent
  ]
})
export class CustomerComponentsModule { }
