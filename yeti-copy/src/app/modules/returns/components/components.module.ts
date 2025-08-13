import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ReturnsCollectionComponent } from './returns-collection/returns-collection.component';
import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { ReturnStatusIconComponent } from './return-status-icon/return-status-icon.component';
import { ReturnItemsPreviewComponent } from './returns-collection/items-preview/return-items-preview.component';

@NgModule({
  declarations: [
    ReturnsCollectionComponent,
    ReturnStatusIconComponent,
    ReturnItemsPreviewComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    RouterModule
  ],
  exports: [
    ReturnsCollectionComponent,
    ReturnStatusIconComponent
  ]
})
export class ReturnsComponentsModule { }
