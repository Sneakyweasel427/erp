import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { UserCreateComponent } from './user-create.component';
import { SettingsFormsModule } from '../../forms/forms.module';
import { UserCreateLoadingSkeletonComponent } from './user-create-loading-skeleton/user-create-loading-skeleton.component';

const routes: Routes = [
    {
        path: '',
        component: UserCreateComponent
    }
];

@NgModule({
    declarations: [
        UserCreateComponent,
        UserCreateLoadingSkeletonComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        SettingsFormsModule
    ]
})
export class UserCreateModule { }
