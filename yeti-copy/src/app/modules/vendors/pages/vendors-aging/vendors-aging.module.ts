import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { VendorsAgingComponent } from './vendors-aging.component';

const routes: Routes = [
  {
    path: '',
    component: VendorsAgingComponent
  }
];

@NgModule({
  declarations: [
    VendorsAgingComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule
  ]
})
export class VendorsAgingModule {
}
