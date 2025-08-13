import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { ProjectsListComponent } from './projects.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ProjectParticipantsPreviewComponent } from './project-participants-preview/project-participants-preview.component';
import { ProjectItemsPreviewComponent } from './project-items-preview/project-items-preview.component';

const routes: Routes = [
  {
    path: '',
    component: ProjectsListComponent
  }
];

@NgModule({
  declarations: [ProjectsListComponent, ProjectParticipantsPreviewComponent, ProjectItemsPreviewComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule
  ]
})
export class ProjectsListModule {}
