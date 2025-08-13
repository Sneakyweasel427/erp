import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { LeadsComponent } from './leads.component';
import {LeadComponentsModule} from '../../components/components.module';

const routes: Routes = [
    {
        path: '',
        component: LeadsComponent
    }
];

@NgModule({
    declarations: [
        LeadsComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        LeadComponentsModule
    ]
})
export class LeadsModule { }
