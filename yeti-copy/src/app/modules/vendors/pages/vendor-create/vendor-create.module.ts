import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { VendorCreateComponent } from './vendor-create.component';
import { VendorCreateLoadingSkeletonComponent } from './loading-skeleton/vendor-create-loading-skeleton.component';
import { VendorsFormsModule } from '../../forms/forms.module';
import {VendorContactsFormComponent} from './vendor-contacts-form/vendor-contacts-form.component';
import { ReactiveFormsModule } from '@angular/forms';


const routes: Routes = [
  {
    path: '',
    component: VendorCreateComponent
  }
];

@NgModule({
  declarations: [
    VendorCreateComponent,
    VendorCreateLoadingSkeletonComponent,
    VendorContactsFormComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    VendorsFormsModule,
    ReactiveFormsModule
  ]
})
export class VendorCreateModule {}
