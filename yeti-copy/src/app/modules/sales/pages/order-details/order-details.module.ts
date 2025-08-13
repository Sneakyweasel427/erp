import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { SalesFormsModule } from '../../forms/forms.module';
import { SalesComponentsModule } from '../../components/components.module';
import { CustomerComponentsModule } from '../../../customers/components/components.module';
import { ExemptionsComponentsModule } from 'src/app/modules/exemptions/components/components.module';
import { ActivityComponentsModule } from 'src/app/modules/activities/components/components.module';
import { ReceivablesComponentsModule } from 'src/app/modules/receivables/components/components.module';

import { OrderDetailsComponent } from './order-details.component';
import { CustomerInfoComponent } from './customer-info/customer-info.component';
import { OrderDetailsService } from './order-details.service';
import { OrderInformationComponent } from './order-information/order-information.component';
import { DocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { OrderFormsService } from '../../forms/order-forms.service';
import { OrderInvoicesComponent } from './invoices/invoices.component';
import { OrderCreditsComponent } from './credits/credits.component';
import { OrderReceiptsComponent } from './receipts/receipts.component';
import { OrderExemptionsComponent } from './exemptions/exemptions.component';

const routes: Routes = [
  {
    path: '',
    component: OrderDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: OrderInformationComponent
      },
      {
        path: 'customer-info',
        component: CustomerInfoComponent
      },
      {
        path: 'documents-and-activities',
        component: DocumentsAndActivitiesComponent
      },
      {
        path: 'invoices',
        component: OrderInvoicesComponent
      },
      {
        path: 'credits',
        component: OrderCreditsComponent
      },
      {
        path: 'receipts',
        component: OrderReceiptsComponent
      },
      {
        path: 'exemptions',
        component: OrderExemptionsComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    OrderDetailsComponent,
    CustomerInfoComponent,
    OrderInformationComponent,
    DocumentsAndActivitiesComponent,
    OrderInvoicesComponent,
    OrderCreditsComponent,
    OrderReceiptsComponent,
    OrderExemptionsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    SalesComponentsModule,
    CustomerComponentsModule,
    SalesFormsModule,
    ActivityComponentsModule,
    ReceivablesComponentsModule,
    ExemptionsComponentsModule
  ],
  providers: [
    OrderDetailsService,
    OrderFormsService
  ]
})
export class OrderDetailsModule { }
