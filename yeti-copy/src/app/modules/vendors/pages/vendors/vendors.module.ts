import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { VendorsComponent } from './vendors.component';
import { VendorComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: VendorsComponent
  }
];

@NgModule({
  declarations: [VendorsComponent],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        SharedModule,
        MaterialModule,
        VendorComponentsModule
    ]
})
export class VendorsModule { }
