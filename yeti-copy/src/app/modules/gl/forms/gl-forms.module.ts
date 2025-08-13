import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { GlJournalEntryBasicInfoFormComponent } from './gl-journal-entry-basic-info-form/gl-journal-entry-basic-info-form.component';
import { SharedModule } from '../../../shared/shared.module';
import { MaterialModule } from '../../../shared/material.module';



@NgModule({
  declarations: [
    GlJournalEntryBasicInfoFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    GlJournalEntryBasicInfoFormComponent
  ]
})
export class GlFormsModule { }
