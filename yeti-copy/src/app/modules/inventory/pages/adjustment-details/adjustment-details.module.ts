import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { PageAdjustmentDetailsComponent } from './adjustment-details.component';
import { AdjustmentInformationComponent } from './adjustment-information/adjustment-information.component';
import { AdjustmentDocumentsAndActivitiesComponent } from './adjustment-documents-and-activities/adjustment-documents-and-activities.component';
import { InventoryComponentsModule } from '../../components/components.module';
import { AdjustmentLoadingSkeletonComponent } from './adjustment-information/adjustment-loading-skeleton/adjustment-loading-skeleton.component';
import { AdjustmentEditBasicInfoComponent } from './adjustment-information/adjustment-edit-basic-info/adjustment-edit-basic-info.component';
import { AdjustmentEditItemsComponent } from './adjustment-information/adjustment-edit-items/adjustment-edit-items.component';
import { InventoryFormsModule } from '../../forms/forms.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';

const routes: Routes = [
  {
    path: '',
    component: PageAdjustmentDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: AdjustmentInformationComponent
      },
      {
        path: 'documents-and-activities',
        component: AdjustmentDocumentsAndActivitiesComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    PageAdjustmentDetailsComponent,
    AdjustmentInformationComponent,
    AdjustmentDocumentsAndActivitiesComponent,
    AdjustmentLoadingSkeletonComponent,
    AdjustmentEditBasicInfoComponent,
    AdjustmentEditItemsComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    InventoryFormsModule,
    InventoryComponentsModule,
    ActivityComponentsModule
  ]
})
export class AdjustmentDetailsModule { }
