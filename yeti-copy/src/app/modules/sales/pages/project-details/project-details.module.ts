import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { ProjectDetailsComponent } from './project-details.component';
import { ProjectOrdersComponent } from './project-orders/project-orders.component';
import { ProjectItemsComponent } from './project-items/project-items.component';
import { ProjectDocumentsAndActivitiesComponent } from './project-documents-and-activities/project-documents-and-activities.component';
import { ProjectInformationComponent } from './project-information/project-information.component';
import { ProjectDetailsService } from './project-details.service';
import { SalesComponentsModule } from '../../components/components.module';
import { ActivityComponentsModule } from 'src/app/modules/activities/components/components.module';

const routes: Routes = [
  {
    path: '',
    component: ProjectDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: ProjectInformationComponent
      },
      {
        path: 'orders',
        component: ProjectOrdersComponent
      },
      {
        path: 'items',
        component: ProjectItemsComponent
      },
      {
        path: 'documents-and-activities',
        component: ProjectDocumentsAndActivitiesComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    ProjectDetailsComponent,
    ProjectOrdersComponent,
    ProjectItemsComponent,
    ProjectDocumentsAndActivitiesComponent,
    ProjectInformationComponent,
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    SalesComponentsModule,
    ActivityComponentsModule
  ],
  providers: [
    ProjectDetailsService
  ]
})
export class ProjectDetailsModule { }
