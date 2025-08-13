import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../../../../shared/shared.module';
import { MaterialModule } from '../../../../shared/material.module';
import { ReturnsComponentsModule } from '../../components/components.module';

import { ReturnsListComponent } from './returns.component';

const routes: Routes = [
  {
    path: '',
    component: ReturnsListComponent
  }
];

@NgModule({
  declarations: [ReturnsListComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    SharedModule,
    MaterialModule,
    ReturnsComponentsModule
  ]
})
export class ReturnsListModule {}
