import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { PayablesComponentsModule } from '../../components/components.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { CreditApDetailsPageComponent } from './creditap-details.component';
import { CreditapInformationComponent } from './credit-information/creditap-information.component';
import { CreditApDocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';



const routes: Routes = [
  {
    path: '',
    component: CreditApDetailsPageComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: CreditapInformationComponent
      },
      {
        path: 'documents-and-activities',
        component: CreditApDocumentsAndActivitiesComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    CreditApDetailsPageComponent,
    CreditapInformationComponent,
    CreditApDocumentsAndActivitiesComponent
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
export class CreditApDetailsModule { }
