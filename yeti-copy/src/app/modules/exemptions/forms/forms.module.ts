import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { ExemptionsFormComponent } from './exemptions-form/exemptions-form.component';
import { ExemptionsReasonFormComponent } from './exemptions-reason-form/exemptions-reason-form.component';

@NgModule({
  declarations: [
    ExemptionsFormComponent,
    ExemptionsReasonFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    ExemptionsFormComponent,
    ExemptionsReasonFormComponent
  ]
})
export class ExemptionFormsModule { }
