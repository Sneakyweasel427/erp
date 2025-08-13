import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// modules
import { CustomerComponentsModule } from '../../components/components.module';
import { AddressBookModule } from 'src/app/modules/address-book/address-book.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { ActivityComponentsModule } from 'src/app/modules/activities/components/components.module';
import { SalesComponentsModule } from 'src/app/modules/sales/components/components.module';
import { ReceivablesComponentsModule } from 'src/app/modules/receivables/components/components.module';

// components
import { CustomerDetailsComponent } from './customer-details.component';
import { CustomerAddressBookComponent } from './address-book/address-book.component';
import { CustomerDocumentsActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { CustomerInformationComponent } from './customer-information/customer-information.component';
import { CustomerOrdersComponent } from './orders/orders.component';
import { CustomerInvoicesComponent } from './invoices/invoices.component';
import { CustomerCreditsComponent } from './credits/credits.component';
import { CustomerItemsHistoryComponent } from './items-history/items-history.component';
import { CustomerExemptionsComponent } from './exemptions/exemptions.component';
import { ExemptionsComponentsModule } from 'src/app/modules/exemptions/components/components.module';
import { CustomerReceiptsComponent } from './receipts/receipts.component';
import { CustomerShipmentsComponent } from './shipments/shipments.component';
import { WarehouseComponentsModule } from 'src/app/modules/warehouse/components/components.module';


const routes: Routes = [
  {
    path: '',
    component: CustomerDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: CustomerInformationComponent
      },
      {
        path: 'address-book',
        component: CustomerAddressBookComponent
      },
      {
        path: 'documents-and-activities',
        component: CustomerDocumentsActivitiesComponent
      },
      {
        path: 'orders',
        component: CustomerOrdersComponent
      },
      {
        path: 'invoices',
        component: CustomerInvoicesComponent
      },
      {
        path: 'credits',
        component: CustomerCreditsComponent
      },
      {
        path: 'receipts',
        component: CustomerReceiptsComponent
      },
      {
        path: 'item-history',
        component: CustomerItemsHistoryComponent
      },
      {
        path: 'exemptions',
        component: CustomerExemptionsComponent
      },
      {
        path: 'shipments',
        component: CustomerShipmentsComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    CustomerDetailsComponent,
    CustomerAddressBookComponent,
    CustomerInformationComponent,
    CustomerDocumentsActivitiesComponent,
    CustomerOrdersComponent,
    CustomerInvoicesComponent,
    CustomerCreditsComponent,
    CustomerItemsHistoryComponent,
    CustomerExemptionsComponent,
    CustomerReceiptsComponent,
    CustomerShipmentsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    CustomerComponentsModule,
    AddressBookModule,
    ActivityComponentsModule,
    SalesComponentsModule,
    ReceivablesComponentsModule,
    ExemptionsComponentsModule,
    WarehouseComponentsModule
  ]
})
export class CustomerDetailsModule { }
