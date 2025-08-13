import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { VendorDetailsService } from './vendor-details.service';
import { VendorComponentsModule } from '../../components/components.module';
import { AddressBookModule } from '../../../address-book/address-book.module';
import { DocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { VendorDetailsPageComponent } from './vendor-details.component';
import { VendorAddressBookComponent } from './address-book/vendor-address-book.component';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { FormsService } from '../../forms/forms.service';
import { VendorInformationComponent } from './vendor-information/vendor-information.component';
import { ReceivablesComponentsModule } from '../../../receivables/components/components.module';
import { SalesComponentsModule } from '../../../sales/components/components.module';
import { PayablesComponentsModule } from '../../../payables/components/components.module';
import { VendorPurchaseOrdersComponent } from './purchase-orders/purchase-orders.component';
import { PurchasingComponentsModule } from '../../../purchasing/components/components.module';
import { VendorPaymentsApComponent } from './paymentsap/paymentsap.component';
import { VendorBillsComponent } from './bills/bills.component';
import { VendorCreditsApComponent } from './creditsap/creditsap.component';

const routes: Routes = [
  {
    path: '',
    component: VendorDetailsPageComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: VendorInformationComponent
      },
      {
        path: 'address-book',
        component: VendorAddressBookComponent
      },
      {
        path: 'documents-and-activities',
        component: DocumentsAndActivitiesComponent
      },
      {
        path: 'purchase-orders',
        component: VendorPurchaseOrdersComponent
      },
      {
        path: 'payments',
        component: VendorPaymentsApComponent
      },
      {
        path: 'bills',
        component: VendorBillsComponent
      },
      {
        path: 'creditsap',
        component: VendorCreditsApComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    VendorDetailsPageComponent,
    DocumentsAndActivitiesComponent,
    VendorAddressBookComponent,
    VendorInformationComponent,
    VendorPaymentsApComponent,
    VendorBillsComponent,
    VendorCreditsApComponent,
    VendorPurchaseOrdersComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    VendorComponentsModule,
    AddressBookModule,
    ActivityComponentsModule,
    ReceivablesComponentsModule,
    SalesComponentsModule,
    PayablesComponentsModule,
    PurchasingComponentsModule
  ],
  providers: [
    FormsService,
    VendorDetailsService
  ]
})
export class VendorDetailsModule { }
