import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { ExemptionCreateComponent } from './exemption-create.component';
import { MaterialModule } from 'src/app/shared/material.module';
import { ExemptionFormsModule } from '../../forms/forms.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ExemptionCreateLoadingSkeletonComponent } from './loading-skeleton/exemption-create-loading-skeleton.component';

const routes: Routes = [
  {
      path: '',
      component: ExemptionCreateComponent
  }
];

@NgModule({
  declarations: [
    ExemptionCreateComponent,
    ExemptionCreateLoadingSkeletonComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    MaterialModule,
    SharedModule,
    ExemptionFormsModule
  ]
})
export class ExemptionCreateModule { }
