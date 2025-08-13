import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';

import { ProjectCreateComponent } from './project-create.component';
import { ProjectFormsService } from '../../forms/project-forms.service';
import { ProjectCreateLoadingSkeletonComponent } from './loading-skeleton/project-create-loading-skeleton.component';
import { SalesFormsModule } from '../../forms/forms.module';

const routes: Routes = [
  {
    path: '',
    component: ProjectCreateComponent
  }
];

@NgModule({
  declarations: [
    ProjectCreateComponent,
    ProjectCreateLoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    SalesFormsModule
  ],
  providers: [
    ProjectFormsService
  ]
})
export class ProjectCreateModule { }
