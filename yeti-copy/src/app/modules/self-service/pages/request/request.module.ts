import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';

import { MaterialModule } from 'src/app/shared/material.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { SelfServiceFormsModule } from '../../forms/forms.module';

import { SelfServiceRequestComponent } from './request.component';

const routes: Routes = [
  {
    path: '',
    component: SelfServiceRequestComponent
  },
];

@NgModule({
  declarations: [
    SelfServiceRequestComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    SelfServiceFormsModule
  ],
  exports: [RouterModule]
})
export class SelfServiceRequestModule { }
