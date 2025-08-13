import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ExemptionsPageComponent } from './exemptions.component';
import { ExemptionsComponentsModule } from '../../components/components.module';

const routes: Routes = [
    {
        path: '',
        component: ExemptionsPageComponent
    }
];

@NgModule({
    declarations: [
        ExemptionsPageComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        ExemptionsComponentsModule
    ]
})
export class ExemptionsListModule { }
