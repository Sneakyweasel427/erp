import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { UsersComponent } from './users.component';
import { SettingsComponentsModule } from '../../components/components.module';

const routes: Routes = [
    {
        path: '',
        component: UsersComponent
    }
];

@NgModule({
    declarations: [
        UsersComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        SettingsComponentsModule
    ]
})
export class UsersModule { }
