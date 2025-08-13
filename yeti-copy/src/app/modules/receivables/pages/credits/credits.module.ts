import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';

import { CreditsPageComponent } from './credits.component';
import { ReceivablesComponentsModule } from '../../components/components.module';

const routes: Routes = [
  {
    path: '',
    component: CreditsPageComponent
  }
];

@NgModule({
  declarations: [
    CreditsPageComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ReceivablesComponentsModule
  ]
})
export class CreditsListModule { }
