import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { SalesFormsModule } from '../forms/forms.module';

import { OrderDetailsComponent } from './order-details/order-details.component';
import { OrderLoadingSkeletonComponent } from './order-details/order-loading-skeleton/order-loading-skeleton.component';
import { ProjectInfoComponent } from './project-details/project-details.component';
import { LoadingSkeletonComponent } from './project-details/loading-skeleton/loading-skeleton.component';
import { ProjectAddParticipantComponent } from './project-details/project-add-participant/project-add-participant.component';
import { ProjectEditBasicInfoComponent } from './project-details/project-edit-basic-info/project-edit-basic-info.component';
import { ProjectEditParticipantComponent } from './project-details/project-edit-participant/project-edit-participant.component';
import { OrderAddCreditCardComponent } from './order-details/order-add-credit-card/order-add-credit-card.component';
import { OrderEditBasicInfoComponent } from './order-details/order-edit-basic-info/order-edit-basic-info.component';
import { OrderEditSalesRepsComponent } from './order-details/order-edit-sales-reps/order-edit-sales-reps.component';
import { OrderItemsEditComponent } from './order-details/order-items-edit/order-items-edit.component';
import { OrderItemsAndMiscsSearchComponent } from './order-items-and-miscs-search/order-items-and-miscs-search.component';
import { OrderItemsAndMiscsComponent } from './order-items-and-miscs/order-items-and-miscs.component';
import { OrderStatusIconComponent } from './order-status-icon/order-status-icon.component';
import { OrderItemsPreviewComponent } from './orders-collection/items-preview/items-preview.component';
import { OrderStatusPreviewComponent } from './order-status-preview/order-status-preview.component';
import { OrdersCollectionComponent } from './orders-collection/orders-collection.component';
import { OrderLineitemStatusIconComponent } from './order-lineitem-status-icon/order-lineitem-status-icon.component';
import { OrderDraftsCollectionComponent } from './order-drafts-collection/order-drafts-collection.component';
import { OrderDraftsAssignUserComponent } from './order-drafts-collection/order-drafts-assign-user/order-drafts-assign-user.component';
import { ProjectCreateComponent } from './project-create/project-create.component';
import { OrderPoStatusPreviewComponent } from './order-po-status-preview/order-po-status-preview.component';

@NgModule({
  declarations: [
    OrdersCollectionComponent,
    OrderDetailsComponent,
    ProjectInfoComponent,
    OrderLoadingSkeletonComponent,
    LoadingSkeletonComponent,
    ProjectAddParticipantComponent,
    ProjectEditBasicInfoComponent,
    ProjectEditParticipantComponent,
    OrderAddCreditCardComponent,
    OrderEditBasicInfoComponent,
    OrderEditSalesRepsComponent,
    OrderItemsEditComponent,
    OrderItemsAndMiscsComponent,
    OrderItemsAndMiscsSearchComponent,
    OrderStatusIconComponent,
    OrderItemsPreviewComponent,
    OrderStatusPreviewComponent,
    OrderPoStatusPreviewComponent,
    OrderLineitemStatusIconComponent,
    OrderDraftsCollectionComponent,
    OrderDraftsAssignUserComponent,
    ProjectCreateComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    SalesFormsModule
  ],
  exports: [
    OrdersCollectionComponent,
    OrderDetailsComponent,
    ProjectInfoComponent,
    OrderItemsAndMiscsComponent,
    OrderItemsAndMiscsSearchComponent,
    OrderStatusIconComponent,
    OrderStatusPreviewComponent,
    OrderPoStatusPreviewComponent,
    OrderLineitemStatusIconComponent,
    OrderDraftsCollectionComponent,
    ProjectCreateComponent
  ]
})
export class SalesComponentsModule { }
