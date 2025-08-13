import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

// modules
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { CustomerComponentsModule } from 'src/app/modules/customers/components/components.module';
import { InvoiceDetailsComponent } from './invoice-details.component';
import { ReceivablesComponentsModule } from '../../components/components.module';
import { ActivityComponentsModule } from 'src/app/modules/activities/components/components.module';

// components
import { InvoiceInformationComponent } from './invoice-information/invoice-information.component';
import { InvoiceCustomerInfoComponent } from './customer-info/customer-info.component';
import { InvoiceDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { InvoiceReceiptsComponent } from './receipts/receipts.component';
import { InvoiceCreditsComponent } from './credits/credits.component';

const routes: Routes = [
  {
    path: '',
    component: InvoiceDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: InvoiceInformationComponent
      },
      {
        path: 'customer-info',
        component: InvoiceCustomerInfoComponent
      },
      {
        path: 'documents-and-activities',
        component: InvoiceDocumentsAndActivitiesComponent
      },
      {
        path: 'credits',
        component: InvoiceCreditsComponent
      },
      {
        path: 'receipts',
        component: InvoiceReceiptsComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    InvoiceDetailsComponent,
    InvoiceInformationComponent,
    InvoiceDocumentsAndActivitiesComponent,
    InvoiceReceiptsComponent,
    InvoiceCustomerInfoComponent,
    InvoiceCreditsComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    CustomerComponentsModule,
    ReceivablesComponentsModule,
    ActivityComponentsModule
  ]
})

export class InvoiceDetailsModule { }
