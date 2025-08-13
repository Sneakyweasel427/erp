import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

import { ProjectBasicInfoFormComponent } from './project-basic-info-form/project-basic-info-form.component';
import { ProjectParticipantFormComponent } from './project-participant-form/project-participant-form.component';
import { OrderBillToFormComponent } from './order-bill-to-form/order-bill-to-form.component';
import { OrderBillContactFormComponent } from './order-bill-contact-form/order-bill-contact-form.component';
import { OrderShipToFormComponent } from './order-ship-to-form/order-ship-to-form.component';
import { OrderShipContactFormComponent } from './order-ship-contact-form/order-ship-contact-form.component';
import { OrderSettingsFormComponent } from './order-settings-form/order-settings-form.component';
import { OrderSalesRepsFormComponent } from './order-sales-reps-form/order-sales-reps-form.component';
import { OrderLineItemFormComponent } from './order-line-item-form/order-line-item-form.component';
import { OrderMiscChargeFormComponent } from './order-misc-charge-form/order-misc-charge-form.component';
import { OrderCreditCardFormComponent } from './order-credit-card-form/order-credit-card-form.component';
import { OrderTypeFormComponent } from './order-type-form/order-type-form.component';
import { OrderNewCreditCardFormComponent } from './order-credit-card-form/order-new-credit-card-form/order-new-credit-card-form.component';

@NgModule({
  declarations: [
    ProjectBasicInfoFormComponent,
    ProjectParticipantFormComponent,
    OrderBillToFormComponent,
    OrderBillContactFormComponent,
    OrderShipToFormComponent,
    OrderShipContactFormComponent,
    OrderSettingsFormComponent,
    OrderSalesRepsFormComponent,
    OrderLineItemFormComponent,
    OrderMiscChargeFormComponent,
    OrderCreditCardFormComponent,
    OrderTypeFormComponent,
    OrderNewCreditCardFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
  ],
    exports: [
        ProjectBasicInfoFormComponent,
        ProjectParticipantFormComponent,
        OrderBillToFormComponent,
        OrderBillContactFormComponent,
        OrderShipToFormComponent,
        OrderShipContactFormComponent,
        OrderSettingsFormComponent,
        OrderSalesRepsFormComponent,
        OrderLineItemFormComponent,
        OrderMiscChargeFormComponent,
        OrderCreditCardFormComponent,
        OrderTypeFormComponent
    ]
})
export class SalesFormsModule { }
