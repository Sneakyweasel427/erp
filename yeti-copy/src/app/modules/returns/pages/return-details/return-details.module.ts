import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ReceivablesComponentsModule } from '../../../receivables/components/components.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { CustomerComponentsModule } from '../../../customers/components/components.module';
import { ReturnsComponentsModule } from '../../components/components.module';
import { RmaFormsModule } from '../../forms/forms.module';
import { ReturnDetailsComponent } from './return-details.component';
import { ReturnInformationComponent } from './return-information/return-information.component';
import { ReturnCustomerComponent } from './customer-info/customer-info.component';
import { ReturnDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { ReturnInvoiceComponent } from './invoice-info/invoice-info.component';
import { ReturnEditBasicInfoComponent } from './return-information/return-edit-basic-info/return-edit-basic-info.component';
import { ReturnEditItemsComponent } from './return-information/return-edit-items/return-edit-items.component';
import { ReturnLoadingSkeletonComponent } from './return-information/return-loading-skeleton/return-loading-skeleton.component';
import { ReturnDetailsService } from './return-details.service';
import { ReturnEditShipUnitsComponent } from './return-information/return-edit-ship-units/return-edit-ship-units.component';
import { ReturnApproveComponent } from './return-information/return-approve/return-approve.component';
import { ReturnReceiveComponent } from './return-information/return-receive/return-receive.component';


const routes: Routes = [
  {
    path: '',
    component: ReturnDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: ReturnInformationComponent
      },
      {
        path: 'customer',
        component: ReturnCustomerComponent
      },
      {
        path: 'documents-and-activities',
        component: ReturnDocumentsAndActivitiesComponent
      },
      {
        path: 'invoice',
        component: ReturnInvoiceComponent
      },
    ]
  }
];


@NgModule({
  declarations: [
    ReturnDetailsComponent,
    ReturnInformationComponent,
    ReturnCustomerComponent,
    ReturnDocumentsAndActivitiesComponent,
    ReturnInvoiceComponent,
    ReturnEditBasicInfoComponent,
    ReturnEditItemsComponent,
    ReturnLoadingSkeletonComponent,
    ReturnEditShipUnitsComponent,
    ReturnApproveComponent,
    ReturnReceiveComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    MaterialModule,
    RouterModule.forChild(routes),
    ReceivablesComponentsModule,
    ActivityComponentsModule,
    CustomerComponentsModule,
    ReturnsComponentsModule,
    RmaFormsModule
  ],
  providers: [
    ReturnDetailsService
  ]
})
export class ReturnDetailsModule { }
