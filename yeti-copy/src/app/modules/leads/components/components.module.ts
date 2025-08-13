import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { LeadFormsModule } from '../forms/forms.module';

import { LeadMatchSearchComponent } from './lead-match-search/lead-match-search.component';
import { CustomerComponentsModule } from '../../customers/components/components.module';
import { LeadStatusIconComponent } from './lead-status-icon/lead-status-icon.component';
import { LeadDetailsComponent } from './lead-details/lead-details.component';
import { LeadEditBasicInfoComponent } from './lead-details/lead-edit-basic-info/lead-edit-basic-info.component';
import { LeadLoadingSkeletonComponent } from './lead-details/lead-loading-skeleton/lead-loading-skeleton.component';

@NgModule({
  declarations: [
    LeadMatchSearchComponent,
    LeadStatusIconComponent,
    LeadDetailsComponent,
    LeadEditBasicInfoComponent,
    LeadLoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    LeadFormsModule,
    SharedModule,
    CustomerComponentsModule
  ],
  exports: [
    LeadMatchSearchComponent,
    LeadStatusIconComponent,
    LeadDetailsComponent
  ]
})
export class LeadComponentsModule { }
