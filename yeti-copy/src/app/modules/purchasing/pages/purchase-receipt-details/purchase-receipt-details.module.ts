import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// modules
import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';

// components
import { PurchasingComponentsModule } from '../../components/components.module';
import { PurchaseReceiptDetailsComponent } from './purchase-receipt-details.component';
import { PurchaseReceiptInformationComponent } from './purchase-receipt-information/purchase-receipt-information.component';
import { DocumentsActivitiesComponent } from './documents-and-activities/documents-and-activities.component';


const routes: Routes = [
  {
    path: '',
    component:  PurchaseReceiptDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component:  PurchaseReceiptInformationComponent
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
    PurchaseReceiptDetailsComponent,
    PurchaseReceiptInformationComponent,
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
export class PurchaseReceiptDetailsModule { }
