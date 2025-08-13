import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { OrderDetailsComponent } from './order-details.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ReceivablesComponentsModule } from '../../../receivables/components/components.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { CustomerComponentsModule } from '../../../customers/components/components.module';
import { WarehouseOrderDetailsService } from './order-details.service';
import { WarehouseComponentsModule } from '../../components/components.module';
import { OrderInformationComponent } from './order-information/order-information.component';
import { OrderCustomerInformationComponent } from './customer-information/customer-information.component';
import { OrderDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { OrderReceiptsComponent } from './receipts/receipts.component';
import { OrderItemsPackingComponent } from './order-information/order-items-packing/order-items-packing.component';
import { LoadingSkeletonComponent } from './order-information/loading-skeleton/loading-skeleton.component';
import { WarehouseFormsModule } from '../../forms/forms.module';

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
        path: 'customer',
        component: OrderCustomerInformationComponent
      },
      {
        path: 'documents-and-activities',
        component: OrderDocumentsAndActivitiesComponent
      },
      {
        path: 'receipts',
        component: OrderReceiptsComponent
      },
    ]
  }
];

@NgModule({
  declarations: [
    OrderDetailsComponent,
    OrderInformationComponent,
    OrderCustomerInformationComponent,
    OrderDocumentsAndActivitiesComponent,
    OrderReceiptsComponent,
    OrderItemsPackingComponent,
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
    WarehouseFormsModule
  ],
  providers: [
    WarehouseOrderDetailsService
  ]
})
export class WarehouseOrderDetailsModule { }
