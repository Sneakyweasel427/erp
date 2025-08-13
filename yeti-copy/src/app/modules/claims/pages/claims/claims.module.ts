import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ClaimsComponentsModule } from '../../components/componets.module';

import { ClaimsListComponent } from './claims.component';

const routes: Routes = [
  {
    path: '',
    component: ClaimsListComponent
  }
];

@NgModule({
  declarations: [ClaimsListComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ClaimsComponentsModule
  ]
})
export class ClaimsListModule {}
