import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

// modules
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { CustomerComponentsModule } from '../../../customers/components/components.module';
import { ReceivablesComponentsModule } from '../../components/components.module';

// components
import { ActivityComponentsModule } from 'src/app/modules/activities/components/components.module';
import { CreditDetailsComponent } from './credit-details.component';
import { CreditInformationComponent } from './credit-information/credit-information.component';
import { CreditCustomerInfoComponent } from './customer-info/customer-info.component';
import { CreditReceiptsComponent } from './receipts/receipts.component';
import { CreditInvoicesComponent } from './invoices/invoices.component';
import { CreditArDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';

const routes: Routes = [
  {
    path: '',
    component: CreditDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: CreditInformationComponent
      },
      {
        path: 'customer-info',
        component: CreditCustomerInfoComponent
      },
      {
        path: 'documents-and-activities',
        component: CreditArDocumentsAndActivitiesComponent
      },
      {
        path: 'invoices',
        component: CreditInvoicesComponent
      },
      {
        path: 'receipts',
        component: CreditReceiptsComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    CreditDetailsComponent,
    CreditCustomerInfoComponent,
    CreditInformationComponent,
    CreditArDocumentsAndActivitiesComponent,
    CreditReceiptsComponent,
    CreditInvoicesComponent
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

export class CreditDetailsModule { }
