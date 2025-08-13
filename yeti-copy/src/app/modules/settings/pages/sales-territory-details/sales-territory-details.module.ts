import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { SettingsFormsModule } from '../../forms/forms.module';
import { SalesTerritoryDetailsComponent } from './sales-territory-details.component';
import { SalesTerritoryInfoComponent } from './sales-territory-info/sales-territory-info.component';
import { SettingsComponentsModule } from '../../components/components.module';
import { SalesTerritoryEditBasicInfoComponent } from './sales-territory-info/edit-basic-info/edit-basic-info.component';
// import { SalesTerritoryInfoLoadingSkeletonComponent } from './sales-territory-info/loading-skeleton/loading-skeleton.component';

const routes: Routes = [
    {
        path: '',
        component: SalesTerritoryDetailsComponent,
        children: [
            {
                path: '',
                pathMatch: 'full',
                redirectTo: 'info'
            },
            {
                path: 'info',
                component: SalesTerritoryInfoComponent
            }
        ]
    }
];

@NgModule({
    declarations: [
        SalesTerritoryDetailsComponent,
        SalesTerritoryInfoComponent,
        SalesTerritoryEditBasicInfoComponent,
        // SalesTerritoryInfoLoadingSkeletonComponent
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
export class SalesTerritoryDetailsModule { }
