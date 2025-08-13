import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { MaterialModule } from 'src/app/shared/material.module';

import { ItemsListComponent } from './items.component';

const routes: Routes = [
    {
        path: '',
        component: ItemsListComponent
    }
];

@NgModule({
    declarations: [
        ItemsListComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule
    ]
})
export class ItemsListModule { }
