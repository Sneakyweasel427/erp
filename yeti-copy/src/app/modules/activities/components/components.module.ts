import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { QuillModule } from 'ngx-quill';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { DocumentsComponentsModule } from '../../documents/components/components.module';

import { ActivityCreateComponent } from './activity-create/activity-create.component';
import { ActivityEmailFormComponent } from './activity-create/email-form/email-form.component';
import { ActivityNotesFormComponent } from './activity-create/notes-form/notes-form.component';
import { ActivityDocumentsFormComponent } from './activity-create/documents-form/documents-form.component';
import { ActivityCreateSkeletonComponent } from './activity-create/loading-skeleton/loading-skeleton.component';
import { ActivitiesAccordionComponent } from './activities-accordion/activities-accordion.component';
import { ActivityPanelComponent } from './activity-panel/activity-panel.component';
import { ActivitiesComponent } from './activities/activities.component';
import { ActivitiesLoadingSkeletonComponent } from './activities/loading-skeleton/loading-skeleton.component';

@NgModule({
  declarations: [
    // ------- START of activity create components -------
    ActivityCreateComponent,
    ActivityCreateSkeletonComponent,
    ActivityEmailFormComponent,
    ActivityNotesFormComponent,
    ActivityDocumentsFormComponent,
    // ------- END of activity create components -------
    ActivitiesAccordionComponent,
    ActivityPanelComponent,
    ActivitiesComponent,
    ActivitiesLoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    QuillModule.forRoot(),
    SharedModule,
    DocumentsComponentsModule
  ],
  exports: [
    ActivityCreateComponent,
    ActivitiesAccordionComponent,
    ActivitiesComponent
  ]
})
export class ActivityComponentsModule { }
