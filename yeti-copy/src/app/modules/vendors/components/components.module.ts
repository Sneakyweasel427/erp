import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from '../../../shared/material.module';

import { SharedModule } from '../../../shared/shared.module';
import { VendorEditBasicInfoComponent } from './vendor-details/vendor-edit-basic-info/vendor-edit-basic-info.component';
import { VendorEditSettingsComponent } from './vendor-details/vendor-edit-settings/vendor-edit-settings.component';
import { VendorEditPurchasingComponent } from './vendor-details/vendor-edit-purchasing/vendor-edit-purchasing.component';
import { VendorLoadingSkeletonComponent } from './vendor-details/loading-skeleton/vendor-loading-skeleton.component';
import { VendorDetailsComponent } from './vendor-details/vendor-details.component';
import { VendorsFormsModule } from '../forms/forms.module';
import { VendorStatusIconComponent } from './vendor-status-icon/vendor-status-icon.component';
import { StatementDetailsPreviewComponent } from './statement-details-preview/statement-details-preview.component';

@NgModule({
  declarations: [
    VendorEditBasicInfoComponent,
    VendorLoadingSkeletonComponent,
    VendorEditSettingsComponent,
    VendorEditPurchasingComponent,
    VendorDetailsComponent,
    VendorStatusIconComponent,
    StatementDetailsPreviewComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    VendorsFormsModule
  ],
  exports: [VendorDetailsComponent, VendorStatusIconComponent, StatementDetailsPreviewComponent]
})

export class VendorComponentsModule {
}
