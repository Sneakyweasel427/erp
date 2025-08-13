import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { PageTransferDetailsComponent } from './transfer-details.component';
import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { TransferDocumentsAndActivitiesComponent } from './transfer-documents-and-activities/transfer-documents-and-activities.component';
import { TransferInformationComponent } from './transfer-information/transfer-information.component';
import { InventoryComponentsModule } from '../../components/components.module';
import { TransferEditItemsComponent } from './transfer-information/transfer-edit-items/transfer-edit-items.component';
import { TransferLoadingSkeletonComponent } from './transfer-information/transfer-loading-skeleton/transfer-loading-skeleton.component';
import { InventoryFormsModule } from '../../forms/forms.module';
import { TransferEditBasicInfoComponent } from './transfer-information/transfer-edit-basic-info/transfer-edit-basic-info.component';
import { TransferDetailsService } from './transfer-details.service';
import { ActivityComponentsModule } from '../../../activities/components/components.module';

const routes: Routes = [
  {
    path: '',
    component: PageTransferDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: TransferInformationComponent
      },
      {
        path: 'documents-and-activities',
        component: TransferDocumentsAndActivitiesComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    PageTransferDetailsComponent,
    TransferDocumentsAndActivitiesComponent,
    TransferInformationComponent,
    TransferEditItemsComponent,
    TransferLoadingSkeletonComponent,
    TransferEditBasicInfoComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    InventoryComponentsModule,
    InventoryFormsModule,
    ActivityComponentsModule
  ],
  providers: [
    TransferDetailsService
  ]
})
export class TransferDetailsModule { }
