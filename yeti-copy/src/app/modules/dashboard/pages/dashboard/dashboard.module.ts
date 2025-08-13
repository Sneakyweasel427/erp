import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { GoogleChartsModule } from 'angular-google-charts';

import { PageDashboardComponent } from './dashboard.component';
import { MaterialModule } from '../../../../shared/material.module';
import { SharedModule } from '../../../../shared/shared.module';
import { LoadingSkeletonComponent } from './loading-skeleton/loading-skeleton.component';

const routes: Routes = [
    {
        path: '',
        component: PageDashboardComponent
    }
];

@NgModule({
    declarations: [
        PageDashboardComponent,
        LoadingSkeletonComponent
    ],
    imports: [
        RouterModule.forChild(routes),
        MaterialModule,
        GoogleChartsModule,
        CommonModule,
        SharedModule,
    ],
    exports: [
        RouterModule
    ]
})
export class DashboardModule { }
