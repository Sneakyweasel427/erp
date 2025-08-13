import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { VendorStatementsComponent } from './vendor-statements.component';


const routes: Routes = [
  {
    path: '',
    component: VendorStatementsComponent
  }
];

@NgModule({
  declarations: [
    VendorStatementsComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule
  ]
})
export class VendorStatementsModule { }
