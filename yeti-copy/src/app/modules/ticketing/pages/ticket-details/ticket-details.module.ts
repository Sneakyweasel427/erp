import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { ActivityComponentsModule} from 'src/app/modules/activities/components/components.module';

import { TicketDetailsComponent } from './ticket-details.component';
import { ActivitiesListComponent } from './activities-list/activities-list.component';
import { ReferenceSummaryComponent } from './reference-summary/reference-summary.component';
import { ReferenceItemComponent } from './reference-item/reference-item.component';
import { AssignToComponent } from './assign-to/assign-to.component';
import { AddDocumentComponent } from './add-document/add-document.component';
import { EmailFlagComponent } from './email-flag/email-flag.component';
import { AttachmentsListComponent } from './attachments-list/attachments-list.component';
import { MinimizedDraftsComponent } from './minimized-drafts/minimized-drafts.component';
import { TicketDetailsSkeletonComponent } from './loading-skeleton/loading-skeleton.component';
import { CustomerComponentsModule } from 'src/app/modules/customers/components/components.module';
import { AccountComponentsModule } from 'src/app/modules/account/components/components.module';

const routes: Routes = [
  {
    path: '',
    component: TicketDetailsComponent
  }
];

@NgModule({
  declarations: [
    TicketDetailsComponent,
    ActivitiesListComponent,
    ReferenceSummaryComponent,
    ReferenceItemComponent,
    AssignToComponent,
    AddDocumentComponent,
    EmailFlagComponent,
    AttachmentsListComponent,
    MinimizedDraftsComponent,
    TicketDetailsSkeletonComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    MaterialModule,
    ActivityComponentsModule,
    CustomerComponentsModule,
    AccountComponentsModule
  ],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ]
})
export class TicketDetailsModule { }
