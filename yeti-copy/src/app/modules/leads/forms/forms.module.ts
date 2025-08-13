import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

import { LeadBasicInfoFormComponent } from './lead-basic-info-form/lead-basic-info-form.component';

@NgModule({
  declarations: [
    LeadBasicInfoFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    LeadBasicInfoFormComponent
  ]
})
export class LeadFormsModule { }
