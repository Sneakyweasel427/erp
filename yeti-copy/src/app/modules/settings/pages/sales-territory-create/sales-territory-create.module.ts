import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { SettingsFormsModule } from '../../forms/forms.module';

import { SalesTerritoryCreateComponent } from './sales-territory-create.component';
// import { SalesTerritoryCreateLoadingSkeletonComponent } from './sales-territory-create-loading-skeleton/sales-territory-create-loading-skeleton.component';

const routes: Routes = [
    {
        path: '',
        component: SalesTerritoryCreateComponent
    }
];

@NgModule({
    declarations: [
        SalesTerritoryCreateComponent,
        // SalesTerritoryCreateLoadingSkeletonComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        SettingsFormsModule
    ]
})
export class SalesTerritoryCreateModule { }
