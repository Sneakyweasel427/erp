import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

//modules
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ActivityComponentsModule } from 'src/app/modules/activities/components/components.module';

//components
import { ReceiptDetailsComponent } from './receipt-details.component';
import { ReceiptInfoComponent } from './receipt-info/receipt-info.component';
import { ReceiptLoadingSkeletonComponent } from './receipt-info/receipt-loading-skeleton/receipt-loading-skeleton';
import { ReceiptDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { ReceiptRefundComponent } from './receipt-info/receipt-refund/receipt-refund.component';
import {ReceivablesFormsModule} from '../../forms/receivables-forms.module';

const routes: Routes = [
  {
    path: '',
    component: ReceiptDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'receipt-info'
      },
      {
        path: 'receipt-info',
        component: ReceiptInfoComponent
      },
      {
        path: 'documents-and-activities',
        component: ReceiptDocumentsAndActivitiesComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    ReceiptDetailsComponent,
    ReceiptInfoComponent,
    ReceiptLoadingSkeletonComponent,
    ReceiptDocumentsAndActivitiesComponent,
    ReceiptRefundComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ActivityComponentsModule,
    ReceivablesFormsModule
  ]
})
export class ReceiptDetailsModule {
}
