import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { BillInformationComponent } from './bill-information/bill-information.component';
import { BillDetailsPageComponent} from './bill-details.component';
import { PayablesComponentsModule } from '../../components/components.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { BillDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { BillPaymentsApComponent } from './paymentsap/paymentsap.component';

const routes: Routes = [
  {
    path: '',
    component: BillDetailsPageComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: BillInformationComponent
      },
      {
        path: 'documents-and-activities',
        component: BillDocumentsAndActivitiesComponent
      },
      {
        path: 'payments',
        component: BillPaymentsApComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    BillDetailsPageComponent,
    BillInformationComponent,
    BillDocumentsAndActivitiesComponent,
    BillPaymentsApComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    PayablesComponentsModule,
    ActivityComponentsModule
  ]
})
export class BillDetailsModule { }
