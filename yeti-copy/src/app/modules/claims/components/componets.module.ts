import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';

import { ClaimStatusIconComponent } from './claim-status-icon/claim-status-icon.component';
import { ClaimsCollectionComponent } from './claims-collection/claims-collection.component';
import { ClaimItemsPreviewComponent } from './claims-collection/items-preview/items-preview.component';

@NgModule({
  declarations: [
    ClaimStatusIconComponent,
    ClaimsCollectionComponent,
    ClaimItemsPreviewComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule
  ],
  exports: [
    ClaimStatusIconComponent,
    ClaimsCollectionComponent,
    ClaimItemsPreviewComponent
  ]
})
export class ClaimsComponentsModule {}
