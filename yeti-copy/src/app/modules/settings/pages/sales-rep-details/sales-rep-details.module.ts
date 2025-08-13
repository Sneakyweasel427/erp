import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { SettingsFormsModule } from '../../forms/forms.module';
import { SalesRepDetailsComponent } from './sales-rep-details.component';
import { SalesRepInfoComponent } from './sales-rep-info/sales-rep-info.component';
import { SettingsComponentsModule } from '../../components/components.module';
import { SalesRepEditBasicInfoComponent } from './sales-rep-info/edit-basic-info/edit-basic-info.component';
import { SalesRepTerritoriesComponent } from './sales-rep-territories/sales-rep-territories.component';

const routes: Routes = [
    {
        path: '',
        component: SalesRepDetailsComponent,
        children: [
            {
                path: '',
                pathMatch: 'full',
                redirectTo: 'info'
            },
            {
                path: 'info',
                component: SalesRepInfoComponent
            },
            {
                path: 'territories',
                component: SalesRepTerritoriesComponent
            }
        ]
    }
];

@NgModule({
    declarations: [
        SalesRepDetailsComponent,
        SalesRepInfoComponent,
        SalesRepTerritoriesComponent,
        SalesRepEditBasicInfoComponent,
        // SalesRepInfoLoadingSkeletonComponent,
        // SalesRepTerritoriesLoadingSkeletonComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        FormsModule,
        ReactiveFormsModule,
        SettingsFormsModule,
        SettingsComponentsModule
    ]
})
export class SalesRepDetailsModule { }
