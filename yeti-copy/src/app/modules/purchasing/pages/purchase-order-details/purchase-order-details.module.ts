import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// modules
import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { PurchasingComponentsModule } from '../../components/components.module';
import { VendorComponentsModule } from 'src/app/modules/vendors/components/components.module';
import { PurchasingFormsModule } from '../../forms/forms.module';

// components
import { PurchaseOrderDetailsComponent } from './purchase-order-details.component';
import { PurchaseOrderInformationComponent } from './purchase-order-information/purchase-order-information.component';
import { VendorInformationComponent } from './vendor-information/vendor-information.component';
import { DocumentsActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { ActivityComponentsModule } from 'src/app/modules/activities/components/components.module';
import { BillsComponent } from './bills/bills.component';
import { PayablesComponentsModule } from 'src/app/modules/payables/components/components.module';
import { PaymentsComponent } from './payments/payments.component';
import { POEditDetailsComponent } from './purchase-order-information/edit-details/edit-details.component';
import { POEditItemsComponent } from './purchase-order-information/edit-items/edit-items.component';

const routes: Routes = [
  {
    path: '',
    component: PurchaseOrderDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: PurchaseOrderInformationComponent
      },
      {
        path: 'vendor',
        component: VendorInformationComponent
      },
      {
        path: 'documents-and-activities',
        component: DocumentsActivitiesComponent
      },
      {
        path: 'bills',
        component: BillsComponent
      },
      {
        path: 'payments',
        component: PaymentsComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    PurchaseOrderDetailsComponent,
    PurchaseOrderInformationComponent,
    VendorInformationComponent,
    DocumentsActivitiesComponent,
    BillsComponent,
    PaymentsComponent,
    POEditDetailsComponent,
    POEditItemsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    PurchasingComponentsModule,
    VendorComponentsModule,
    ActivityComponentsModule,
    PayablesComponentsModule,
    PurchasingFormsModule
  ]
})
export class PurchaseOrderDetailsModule { }
