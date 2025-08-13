import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { GlJournalDetailsComponent } from './gl-journal-details.component';
import { GlJournalInfoComponent } from './gl-journal-info/gl-journal-info.component';
import { DocumentsAndActivitiesComponent } from './documents-and-activities/documents-and-activities.component';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { EntryLoadingSkeletonComponent } from './gl-journal-info/entry-loading-skeleton/entry-loading-skeleton.component';
import { GLComponentsModule } from '../../components/components.module';
import { ActivityComponentsModule } from '../../../activities/components/components.module';

const routes: Routes = [
  {
    path: '',
    component: GlJournalDetailsComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'info'
      },
      {
        path: 'info',
        component: GlJournalInfoComponent
      },
      {
        path: 'documents-and-activities',
        component: DocumentsAndActivitiesComponent
      }
    ]
  }
];

@NgModule({
  declarations: [
    GlJournalDetailsComponent,
    GlJournalInfoComponent,
    DocumentsAndActivitiesComponent,
    EntryLoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    GLComponentsModule,
    ActivityComponentsModule
  ]
})
export class GlJournalDetailsModule { }
