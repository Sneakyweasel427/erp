import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { SettingsFormsModule } from '../../forms/forms.module';

import { SalesRepCreateComponent } from './sales-rep-create.component';
// import { SalesRepCreateLoadingSkeletonComponent } from './sales-rep-create-loading-skeleton/sales-rep-create-loading-skeleton.component';

const routes: Routes = [
    {
        path: '',
        component: SalesRepCreateComponent
    }
];

@NgModule({
    declarations: [
        SalesRepCreateComponent,
        // SalesRepCreateLoadingSkeletonComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        FormsModule,
        ReactiveFormsModule,
        SharedModule,
        MaterialModule,
        SettingsFormsModule
    ]
})
export class SalesRepCreateModule { }
