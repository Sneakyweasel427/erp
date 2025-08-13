import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { UserDetailsComponent } from './user-details.component';
import { UserInfoComponent } from './user-info/user-info.component';
import { UserApplicationsComponent } from './user-applications/user-applications.component';
import { UserLoadingSkeletonComponent } from './user-info/user-loading-skeleton/user-loading-skeleton.component';
import { UserEditBasicInfoComponent } from './user-info/user-edit-basic-info/user-edit-basic-info.component';
import { SettingsFormsModule } from '../../forms/forms.module';
import { UserApplicationsLoadingSkeletonComponent } from './user-applications/loading-skeleton/loading-skeleton.component';

const routes: Routes = [
    {
        path: '',
        component: UserDetailsComponent,
        children: [
            {
                path: '',
                pathMatch: 'full',
                redirectTo: 'info'
            },
            {
                path: 'info',
                component: UserInfoComponent
            },
            {
                path: 'applications',
                component: UserApplicationsComponent
            }
        ]
    }
];

@NgModule({
    declarations: [
        UserDetailsComponent,
        UserInfoComponent,
        UserApplicationsComponent,
        UserLoadingSkeletonComponent,
        UserEditBasicInfoComponent,
        UserApplicationsLoadingSkeletonComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        FormsModule,
        ReactiveFormsModule,
        SettingsFormsModule
    ]
})
export class UserDetailsModule { }
