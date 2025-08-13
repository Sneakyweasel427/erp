import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { QuillModule } from 'ngx-quill';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { TicketCreateComponent } from './ticket-create/ticket-create.component';
import { TicketEditComponent } from './ticket-edit/ticket-edit.component';
import { ReferencesSearchResultsComponent } from './references-search-results/references-search-results.component';

@NgModule({
  declarations: [
    TicketCreateComponent,
    TicketEditComponent,
    ReferencesSearchResultsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    TicketCreateComponent,
    QuillModule
  ]
})
export class TicketingComponentsModule { }
