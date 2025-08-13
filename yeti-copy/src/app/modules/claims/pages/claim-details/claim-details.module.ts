import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { ClaimDetailsComponent } from './claim-details.component';
import { ClaimInformationComponent } from './claim-information/claim-information.component';
import { ClaimCustomerComponent } from './customer-info/customer-info.component';
import { ClaimDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { ClaimInvoiceComponent } from './invoice-info/invoice-info.component';
import { ClaimDetailsService } from './claim-details.service';
import { ReceivablesComponentsModule } from '../../../receivables/components/components.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { CustomerComponentsModule } from '../../../customers/components/components.module';
import { ClaimLoadingSkeletonComponent } from './claim-information/claim-loading-skeleton/claim-loading-skeleton.component';
import { ClaimsComponentsModule } from '../../components/componets.module';
import { ClaimEditBasicInfoComponent } from './claim-information/claim-edit-basic-info/claim-edit-basic-info.component';
import { ClaimFormsModule } from '../../forms/forms.module';
import { ClaimEditItemsComponent } from './claim-information/claim-edit-items/claim-edit-items.component';
import { ClaimCloseComponent } from './claim-information/claim-close/claim-close.component';

const routes: Routes = [
  {
    path: '',
    component: ClaimDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: ClaimInformationComponent
      },
      {
        path: 'customer',
        component: ClaimCustomerComponent
      },
      {
        path: 'documents-and-activities',
        component: ClaimDocumentsAndActivitiesComponent
      },
      {
        path: 'invoice',
        component: ClaimInvoiceComponent
      },
    ]
  }
];

@NgModule({
  declarations: [
    ClaimDetailsComponent,
    ClaimCustomerComponent,
    ClaimDocumentsAndActivitiesComponent,
    ClaimInvoiceComponent,
    ClaimInformationComponent,
    ClaimLoadingSkeletonComponent,
    ClaimEditBasicInfoComponent,
    ClaimEditItemsComponent,
    ClaimCloseComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ClaimsComponentsModule,
    ClaimFormsModule,
    ReceivablesComponentsModule,
    ActivityComponentsModule,
    CustomerComponentsModule,
  ],
  providers: [
    ClaimDetailsService,
  ]
})
export class ClaimDetailsModule { }
