import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';


// modules
import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';
import { ProductionComponentsModule } from '../../components/components.module';

// components
import { ProductionBatchDetailsComponent } from './production-batch-details.component';
import { ProductionBatchInformationComponent } from './production-batch-information/production-batch-information.component';
import { DocumentsActivitiesComponent } from './documents-and-activities/documents-and-activities.component';


const routes: Routes = [
  {
    path: '',
    component: ProductionBatchDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: ProductionBatchInformationComponent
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
    ProductionBatchDetailsComponent,
    ProductionBatchInformationComponent,
    DocumentsActivitiesComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    ProductionComponentsModule,
    ActivityComponentsModule,
  ]
})
export class ProductionBatchDetailsModule { }
