import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ShipmentDetailsComponent } from './shipment-details.component';
import { ShipmentInformationComponent } from './shipment-information/shipment-information.component';
import { ShipmentDetailsService } from './shipment-details.service';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ReceivablesComponentsModule } from '../../../receivables/components/components.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { CustomerComponentsModule } from '../../../customers/components/components.module';
import { WarehouseComponentsModule } from '../../components/components.module';
import { SalesComponentsModule } from '../../../sales/components/components.module';
import { ShipmentCustomerInformationComponent } from './customer-information/customer-information.component';
import { ShipmentDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { ShipmentReceiptsComponent } from './receipts/receipts.component';
import { ShipmentEditBasicInfoComponent } from './shipment-information/shipment-edit-basic-info/shipment-edit-basic-info.component';
import { WarehouseFormsModule } from '../../forms/forms.module';
import { ShipmentEditBolComponent } from './shipment-information/shipment-edit-bol/shipment-edit-bol.component';
import { ShipmentUpdateToInvComponent } from './shipment-information/shipment-update-to-inv/shipment-update-to-inv.component';
import { ShipmentUpdateToShippedComponent } from './shipment-information/shipment-update-to-shipped/shipment-update-to-shipped.component';
import { LoadingSkeletonComponent } from './shipment-information/loading-skeleton/loading-skeleton.component';

const routes: Routes = [
  {
    path: '',
    component: ShipmentDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: ShipmentInformationComponent
      },
      {
        path: 'customer',
        component: ShipmentCustomerInformationComponent
      },
      {
        path: 'documents-and-activities',
        component: ShipmentDocumentsAndActivitiesComponent
      },
      {
        path: 'receipts',
        component: ShipmentReceiptsComponent
      },
    ]
  }
];

@NgModule({
  declarations: [
    ShipmentDetailsComponent,
    ShipmentInformationComponent,
    ShipmentCustomerInformationComponent,
    ShipmentDocumentsAndActivitiesComponent,
    ShipmentReceiptsComponent,
    ShipmentEditBasicInfoComponent,
    ShipmentEditBolComponent,
    ShipmentUpdateToInvComponent,
    ShipmentUpdateToShippedComponent,
    LoadingSkeletonComponent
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
    WarehouseComponentsModule,
    SalesComponentsModule,
    WarehouseFormsModule
  ],
  providers: [
    ShipmentDetailsService
  ]
})
export class ShipmentDetailsModule { }
