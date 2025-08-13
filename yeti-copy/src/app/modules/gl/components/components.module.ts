import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { GlAccountsCollectionComponent } from './gl-accounts-collection/gl-accounts-collection.component';
import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { GlAccountDetailsPreviewComponent } from './gl-accounts-collection/account-details-preview/account-details-preview.component';
import { DocumentDetailsPreviewComponent } from './gl-accounts-collection/account-details-preview/document-details-preview/document-details-preview.component';
import { GlJournalCollectionComponent } from './gl-journal-collection/gl-journal-collection.component';
import { GlJournalDetailsPreviewComponent } from './gl-journal-collection/journal-details-preview/journal-details-preview.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GlJournalEntryStatusIconComponent } from './gl-journal-entry-status-icon/gl-journal-entry-status-icon.component';



@NgModule({
  declarations: [
    GlAccountsCollectionComponent,
    GlAccountDetailsPreviewComponent,
    DocumentDetailsPreviewComponent,
    GlJournalCollectionComponent,
    GlJournalDetailsPreviewComponent,
    GlJournalEntryStatusIconComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  exports: [
    GlAccountsCollectionComponent,
    GlJournalCollectionComponent,
    GlJournalEntryStatusIconComponent
  ]
})
export class GLComponentsModule { }
