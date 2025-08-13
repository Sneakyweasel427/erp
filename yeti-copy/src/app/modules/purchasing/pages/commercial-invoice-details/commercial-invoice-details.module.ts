import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// modules
import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { PurchasingComponentsModule } from '../../components/components.module';

// components
import { CommercialInvoiceDetailsComponent } from './commercial-invoice-details.component';
import { CommercialInvoiceInformationComponent } from './commercial-invoice-information/commercial-invoice-information.component';
import { DocumentsActivitiesComponent } from './documents-and-activities/documents-and-activities.component';


const routes: Routes = [
  {
    path: '',
    component: CommercialInvoiceDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: CommercialInvoiceInformationComponent
      },
      {
        path: 'documents-and-activities',
        component: DocumentsActivitiesComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    CommercialInvoiceDetailsComponent,
    CommercialInvoiceInformationComponent,
    DocumentsActivitiesComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    PurchasingComponentsModule,
    ActivityComponentsModule,
  ]
})
export class CommercialInvoiceDetailsModule { }
