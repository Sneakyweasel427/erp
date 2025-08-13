import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { PaymentDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { PaymentApDetailsPageComponent } from './paymentap-details.component';
import { PayablesComponentsModule } from '../../components/components.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { PaymentApInformationComponent } from './paymentap-information/paymentap-information.component';



const routes: Routes = [
  {
    path: '',
    component: PaymentApDetailsPageComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: PaymentApInformationComponent
      },
      {
        path: 'documents-and-activities',
        component: PaymentDocumentsAndActivitiesComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    PaymentApDetailsPageComponent,
    PaymentApInformationComponent,
    PaymentDocumentsAndActivitiesComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    PayablesComponentsModule,
    ActivityComponentsModule,
  ]
})
export class PaymentApDetailsModule { }
