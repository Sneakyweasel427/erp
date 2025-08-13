import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../shared/material.module';
import { RouterModule, Routes } from '@angular/router';

import { BillsComponent } from './bills.component';
import { SharedModule } from '../../../../shared/shared.module';
import { PayablesComponentsModule } from '../../components/components.module';


const routes: Routes = [
  {
    path: '',
    component: BillsComponent
  }
];

@NgModule({
    declarations: [BillsComponent],
    exports: [
        BillsComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        PayablesComponentsModule
    ]
})
export class BillsModule { }
