import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterialModule } from '../../../shared/material.module';
import { SharedModule } from '../../../shared/shared.module';
import { ExemptionFormsModule } from '../forms/forms.module';

import { ExemptionsCollectionComponent } from './exemptions-collection/exemptions-collection.component';
import { ExemptionDetailsComponent } from './exemption-details/exemption-details.component';
import { ExemptionEditComponent } from './exemption-edit/exemption-edit.component';
import { ExemptionStatusIconComponent } from './exemption-status-icon/exemption-status-icon.component';
import { ExemptionChangeStatusComponent } from './exemption-details/exemption-change-status/exemption-change-status.component';

@NgModule({
    declarations: [
        ExemptionsCollectionComponent,
        ExemptionDetailsComponent,
        ExemptionEditComponent,
        ExemptionStatusIconComponent,
        ExemptionChangeStatusComponent
    ],
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        ReactiveFormsModule,
        MaterialModule,
        SharedModule,
        ExemptionFormsModule
    ],
    exports: [
        ExemptionsCollectionComponent,
        ExemptionDetailsComponent,
        ExemptionStatusIconComponent
    ]
})
export class ExemptionsComponentsModule { }
