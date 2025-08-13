import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { ClaimBasicInfoFormComponent } from './claim-basic-info-form/claim-basic-info-form.component';
import { ClaimItemsFormComponent } from './claim-items-form/claim-items-form.component';
import { ReceivablesComponentsModule } from '../../receivables/components/components.module';
import { ClaimCloseFormComponent } from './claim-close-form/claim-close-form.component';

@NgModule({
  declarations: [
    ClaimBasicInfoFormComponent,
    ClaimItemsFormComponent,
    ClaimCloseFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MaterialModule,
    SharedModule,
    ReceivablesComponentsModule
  ],
  exports: [
    ClaimBasicInfoFormComponent,
    ClaimItemsFormComponent,
    ClaimCloseFormComponent
  ]
})
export class ClaimFormsModule { }
